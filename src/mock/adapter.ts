import {
  AxiosError,
  AxiosHeaders,
  type AxiosAdapter,
  type AxiosResponse,
  type InternalAxiosRequestConfig,
} from "axios";
import type { Customer } from "../api/services/customerService";
import type { Vehicle } from "../api/services/carsService";
import { ApprovalStatus } from "../api/types/enums";
import { MOCK_LATENCY_MS } from "./config";
import {
  buildCustomer,
  MOCK_CUSTOMER_ID,
  resolveScenario,
  type MockScenario,
} from "./data";

/**
 * Adapter do axios que substitui a rede no modo mock. Cobre todas as rotas
 * usadas pelo app; qualquer outra responde 404 (e aparece no log).
 *
 * O cenário viaja dentro do token ("mock-token:<cenário>"), então a sessão
 * continua válida depois de fechar e abrir o app. Os dados ficam em memória:
 * edições (veículo, perfil) voltam ao padrão quando o app é reiniciado.
 */

const TOKEN_PREFIX = "mock-token:";

const customers = new Map<MockScenario, Customer>();
/** Quantas vezes o cadastro pendente já consultou /customers/me. */
let pendingChecks = 0;

const getCustomer = (scenario: MockScenario) => {
  let customer = customers.get(scenario);
  if (!customer) {
    customer = buildCustomer(scenario);
    customers.set(scenario, customer);
  }
  return customer;
};

const scenarioFromConfig = (config: InternalAxiosRequestConfig): MockScenario | null => {
  const auth = String(config.headers?.Authorization ?? "");
  const token = auth.replace(/^Bearer\s+/i, "");
  if (!token.startsWith(TOKEN_PREFIX)) return null;
  return (token.slice(TOKEN_PREFIX.length) as MockScenario) || "approved";
};

const parseBody = (data: unknown): any => {
  if (typeof data !== "string") return data;
  try {
    return JSON.parse(data);
  } catch {
    return data;
  }
};

const respond = (
  config: InternalAxiosRequestConfig,
  status: number,
  data: unknown = "",
): AxiosResponse => ({
  data,
  status,
  statusText: String(status),
  headers: new AxiosHeaders(),
  config,
  request: {},
});

const fail = (config: InternalAxiosRequestConfig, status: number, data: unknown) => {
  const response = respond(config, status, data);
  return new AxiosError(
    `Request failed with status code ${status}`,
    status >= 500 ? AxiosError.ERR_BAD_RESPONSE : AxiosError.ERR_BAD_REQUEST,
    config,
    {},
    response,
  );
};

type Handler = (
  config: InternalAxiosRequestConfig,
  match: RegExpMatchArray,
  body: any,
) => AxiosResponse | AxiosError;

const requireSession = (
  config: InternalAxiosRequestConfig,
  next: (customer: Customer, scenario: MockScenario) => AxiosResponse | AxiosError,
) => {
  const scenario = scenarioFromConfig(config);
  if (!scenario) return fail(config, 401, "");
  return next(getCustomer(scenario), scenario);
};

const routes: [string, RegExp, Handler][] = [
  [
    "POST",
    /^\/customers\/login$/,
    (config, _m, body) => {
      const email = String(body?.email ?? "");
      const scenario = resolveScenario(email);
      if (scenario === "rejected") {
        return fail(
          config,
          400,
          "Cadastro rejeitado. Procure uma loja parceira para mais informações.",
        );
      }
      const customer = getCustomer(scenario);
      if (scenario === "pending") pendingChecks = 0;
      return respond(config, 200, {
        id: customer.id,
        username: customer.name,
        email: email || customer.email,
        token: `${TOKEN_PREFIX}${scenario}`,
        sessionTimeout: 86400,
        isActive: customer.isActive,
        approvalStatus: customer.approvalStatus,
        approvalStatusDescription: customer.approvalStatusDescription,
      });
    },
  ],
  ["POST", /^\/auth\/password-recovery(\/confirm)?$/, (config) => respond(config, 204)],
  [
    "POST",
    /^\/customers$/,
    (config, _m, body) =>
      respond(config, 201, {
        ...buildCustomer("pending"),
        id: "mock-customer-novo",
        name: body?.name ?? null,
        email: body?.email ?? null,
        phoneNumber: body?.phoneNumber ?? null,
      }),
  ],
  [
    "GET",
    /^\/customers\/me$/,
    (config) =>
      requireSession(config, (customer, scenario) => {
        // Simula o funcionário aprovando: a 1ª consulta ainda vem pendente,
        // a partir da 2ª ("Verificar aprovação") vem aprovado.
        if (scenario === "pending" && customer.approvalStatus !== ApprovalStatus.Approved) {
          pendingChecks += 1;
          if (pendingChecks >= 2) {
            customer.approvalStatus = ApprovalStatus.Approved;
            customer.approvalStatusDescription = "Approved";
            customer.isActive = true;
          }
        }
        return respond(config, 200, customer);
      }),
  ],
  [
    "PUT",
    /^\/customers\/([^/]+)$/,
    (config, _m, body) =>
      requireSession(config, (customer) => {
        if (body?.name !== undefined) customer.name = body.name;
        if (body?.email !== undefined) customer.email = body.email;
        if (body?.phoneNumber !== undefined) customer.phoneNumber = body.phoneNumber;
        if (body?.address) {
          customer.address = { id: customer.address?.id ?? "mock-address", ...body.address };
        }
        return respond(config, 204);
      }),
  ],
  [
    "PATCH",
    /^\/customers\/([^/]+)\/password$/,
    (config) => requireSession(config, () => respond(config, 204)),
  ],
  [
    "PATCH",
    /^\/customers\/([^/]+)\/profile-photo$/,
    // A foto escolhida continua sendo exibida pela URI local na tela de perfil.
    (config) => requireSession(config, () => respond(config, 204)),
  ],
  [
    "POST",
    /^\/vehicles$/,
    (config, _m, body) =>
      requireSession(config, (customer) => {
        const vehicles = customer.vehicles ?? [];
        if (body?.isMain) vehicles.forEach((v) => (v.isMain = false));
        const vehicle: Vehicle = {
          id: `mock-vehicle-${Date.now()}`,
          customerId: customer.id ?? MOCK_CUSTOMER_ID,
          licensePlate: body?.licensePlate ?? null,
          brand: body?.brand ?? null,
          model: body?.model ?? null,
          year: Number(body?.year) || 0,
          currentMileage: null,
          approvalStatus: ApprovalStatus.Approved,
          approvalStatusDescription: "Approved",
          approvedByEmployeeId: null,
          approvalDate: new Date().toISOString(),
          createdAt: new Date().toISOString(),
          lastEvaluationDate: null,
          lastEvaluationMileage: null,
          isMain: !!body?.isMain || vehicles.length === 0,
          labels: [],
        };
        customer.vehicles = [...vehicles, vehicle];
        return respond(config, 201, vehicle);
      }),
  ],
  [
    "PUT",
    /^\/vehicles\/([^/]+)$/,
    (config, match, body) =>
      requireSession(config, (customer) => {
        const vehicles = customer.vehicles ?? [];
        const vehicle = vehicles.find((v) => v.id === match[1]);
        if (!vehicle) return fail(config, 404, "Veículo não encontrado.");
        if (body?.isMain) vehicles.forEach((v) => (v.isMain = false));
        Object.assign(vehicle, {
          licensePlate: body?.licensePlate ?? vehicle.licensePlate,
          brand: body?.brand ?? vehicle.brand,
          model: body?.model ?? vehicle.model,
          year: Number(body?.year) || vehicle.year,
          isMain: body?.isMain ?? vehicle.isMain,
        });
        return respond(config, 204);
      }),
  ],
];

export const mockAdapter: AxiosAdapter = async (config) => {
  const method = (config.method ?? "get").toUpperCase();
  const path = (config.url ?? "").split("?")[0];
  const body = parseBody(config.data);

  await new Promise((resolve) => setTimeout(resolve, MOCK_LATENCY_MS));

  for (const [routeMethod, pattern, handler] of routes) {
    if (routeMethod !== method) continue;
    const match = path.match(pattern);
    if (!match) continue;

    const result = handler(config, match, body);
    if (result instanceof AxiosError) throw result;
    return result;
  }

  console.warn(`[mock] rota sem mock: ${method} ${path}`);
  throw fail(config, 404, `Rota sem mock: ${method} ${path}`);
};
