import type { Customer } from "../api/services/customerService";
import type { Vehicle } from "../api/services/carsService";
import type { Label, LabelItem } from "../api/services/labelsService";
import { ApprovalStatus } from "../api/types/enums";

/**
 * Dados do mock: os mesmos do canvas "App Motorista — novo visual"
 * (Marcos da Silva, Fiat Argo 2022 RVB2E03, óleo Mobil 5W-30 sintético).
 *
 * Cenários, escolhidos pelo e-mail digitado no login (qualquer senha):
 *  - padrão            → ATENÇÃO (faltam 4 dias), como no protótipo
 *  - "emdia"           → EM DIA (faltam 32 dias)
 *  - "trocaja"         → TROQUE JÁ (falta 1 dia)
 *  - "hoje"            → TROQUE JÁ (a troca é hoje)
 *  - "atrasado"        → VENCIDA (há 3 dias)
 *  - "semetiqueta"     → SEM REGISTRO (carro sem nenhuma troca)
 *  - "veiculopendente" → carro aguardando aprovação
 *  - "semveiculo"      → nenhum carro cadastrado
 *  - "pendente"        → cadastro pendente (aprova no "Verificar aprovação")
 *  - "rejeitado"       → login recusado com 400, como o backend
 */
export type MockScenario =
  | "approved"
  | "upToDate"
  | "changeNow"
  | "today"
  | "overdue"
  | "noLabel"
  | "vehiclePending"
  | "noVehicle"
  | "pending"
  | "rejected";

export const resolveScenario = (email: string): MockScenario => {
  const value = email.toLowerCase();
  // "veiculopendente" antes de "pendente", que também casaria.
  if (value.includes("veiculopendente")) return "vehiclePending";
  if (value.includes("pendente")) return "pending";
  if (value.includes("rejeitado")) return "rejected";
  if (value.includes("semveiculo")) return "noVehicle";
  if (value.includes("semetiqueta")) return "noLabel";
  if (value.includes("atrasado")) return "overdue";
  if (value.includes("emdia")) return "upToDate";
  if (value.includes("trocaja")) return "changeNow";
  if (value.includes("hoje")) return "today";
  return "approved";
};

/** Dias até a próxima troca, por cenário. */
const DAYS_UNTIL_CHANGE: Partial<Record<MockScenario, number>> = {
  approved: 4,
  upToDate: 32,
  changeNow: 1,
  today: 0,
  overdue: -3,
  pending: 4,
};

export const MOCK_CUSTOMER_ID = "mock-customer-0001";

const DAY = 24 * 60 * 60 * 1000;
const daysFromNow = (days: number) => new Date(Date.now() + days * DAY).toISOString();

let idSeq = 0;
const nextId = (prefix: string) => `${prefix}-${(++idSeq).toString().padStart(4, "0")}`;

type ItemSeed = {
  type: string;
  serviceId: number;
  brand?: string;
  viscosity?: string;
  specification?: string;
  composition?: string;
  packageType?: string;
  intervalDays: number;
  intervalKm: number;
};

const ITEM_SEEDS = {
  oleoMotor: {
    type: "Óleo motor",
    serviceId: 1,
    brand: "Mobil",
    viscosity: "5W-30",
    specification: "API SP",
    composition: "Sintético",
    packageType: "Granel",
    intervalDays: 180,
    intervalKm: 10000,
  },
  filtroOleo: {
    type: "Filtro de óleo",
    serviceId: 2,
    brand: "Tecfil",
    specification: "PSL 315",
    intervalDays: 180,
    intervalKm: 10000,
  },
  filtroAr: {
    type: "Filtro de ar",
    serviceId: 3,
    brand: "Mann",
    specification: "C 27 006",
    intervalDays: 365,
    intervalKm: 20000,
  },
  filtroCombustivel: {
    type: "Filtro de combustível",
    serviceId: 4,
    brand: "Bosch",
    specification: "GB 0450",
    intervalDays: 365,
    intervalKm: 20000,
  },
} satisfies Record<string, ItemSeed>;

type ItemKey = keyof typeof ITEM_SEEDS;

const buildItem = (
  labelId: string,
  seed: ItemSeed,
  changedDaysAgo: number,
  mileage: number,
  nextInDays?: number,
): LabelItem => {
  const nextDays = nextInDays ?? seed.intervalDays - changedDaysAgo;
  return {
    id: nextId("item"),
    labelId,
    providedServiceId: seed.serviceId,
    maintenanceTypeName: seed.type,
    lastChangeDate: daysFromNow(-changedDaysAgo),
    lastChangeInKm: mileage,
    nextChangeDate: daysFromNow(nextDays),
    nextChangeInKm: mileage + seed.intervalKm,
    brand: seed.brand ?? null,
    specification: seed.specification ?? null,
    viscosity: seed.viscosity ?? null,
    composition: seed.composition ?? null,
    packageType: seed.packageType ?? null,
    isExpired: nextDays < 0,
    status: nextDays < 0 ? "Expired" : "Reviewed",
  };
};

const buildLabel = (
  vehicle: Pick<Vehicle, "id" | "licensePlate">,
  daysAgo: number,
  mileage: number,
  company: string,
  employee: string,
  items: ItemKey[],
  /** Dias até a próxima troca por item; sem valor = intervalo do item. */
  nextInDays: Partial<Record<ItemKey, number>> = {},
): Label => {
  const id = nextId("label");
  return {
    id,
    vehicleId: vehicle.id,
    employeeId: nextId("employee"),
    companyId: nextId("company"),
    vehicleLicensePlate: vehicle.licensePlate,
    employeeName: employee,
    companyName: company,
    createdAt: daysFromNow(-daysAgo),
    mileage,
    itemsApplied: items.map((key) =>
      buildItem(id, ITEM_SEEDS[key], daysAgo, mileage, nextInDays[key]),
    ),
  };
};

export const buildCustomer = (scenario: MockScenario): Customer => {
  idSeq = 0;

  const vehicle: Vehicle = {
    id: nextId("vehicle"),
    customerId: MOCK_CUSTOMER_ID,
    licensePlate: "RVB2E03",
    brand: "Fiat",
    model: "Argo",
    year: 2022,
    currentMileage: 54300,
    approvalStatus: ApprovalStatus.Approved,
    approvalStatusDescription: "Approved",
    approvedByEmployeeId: "mock-employee",
    approvalDate: daysFromNow(-700),
    createdAt: daysFromNow(-710),
    lastEvaluationDate: null,
    lastEvaluationMileage: null,
    isMain: true,
    labels: [],
  };

  // As 4 trocas do canvas (C10), com datas relativas a hoje. A mais recente
  // define a próxima troca: óleo e filtro vencem em 58.600 km.
  const soonest = DAYS_UNTIL_CHANGE[scenario] ?? 4;
  vehicle.labels = [
    buildLabel(vehicle, 162, 48600, "Auto Center Avenida", "João Pereira",
      ["oleoMotor", "filtroOleo"], { oleoMotor: soonest, filtroOleo: soonest }),
    buildLabel(vehicle, 338, 38900, "Auto Center Avenida", "João Pereira",
      ["oleoMotor", "filtroOleo", "filtroAr"]),
    buildLabel(vehicle, 515, 29400, "Troca Rápida Norte", "Carla Mendes",
      ["oleoMotor", "filtroOleo"]),
    buildLabel(vehicle, 688, 19800, "Troca Rápida Norte", "Carla Mendes",
      ["oleoMotor", "filtroOleo", "filtroCombustivel"]),
  ];
  vehicle.lastEvaluationDate = vehicle.labels[0].createdAt;
  vehicle.lastEvaluationMileage = vehicle.labels[0].mileage;

  if (scenario === "noLabel" || scenario === "vehiclePending") {
    vehicle.labels = [];
    vehicle.lastEvaluationDate = null;
    vehicle.lastEvaluationMileage = null;
  }
  if (scenario === "vehiclePending") {
    vehicle.approvalStatus = ApprovalStatus.WaitingApproval;
    vehicle.approvalStatusDescription = "WaitingApproval";
    vehicle.approvedByEmployeeId = null;
    vehicle.approvalDate = null;
  }

  const status =
    scenario === "pending" ? ApprovalStatus.WaitingApproval : ApprovalStatus.Approved;

  return {
    id: MOCK_CUSTOMER_ID,
    name: "Marcos da Silva",
    email: "marcos@email.com",
    phoneNumber: "11987654321",
    isActive: status === ApprovalStatus.Approved,
    approvalStatus: status,
    approvalStatusDescription: ApprovalStatus[status],
    // A foto vem de src/mock/assets/avatar.png (ver tela de perfil). Sem
    // foto, o perfil mostra a inicial "M", como no canvas.
    hasProfilePhoto: true,
    lastCompany: { id: "mock-company", name: "Auto Center Avenida" },
    vehicles: scenario === "noVehicle" ? [] : [vehicle],
    address: {
      id: "mock-address",
      postalCode: "01310100",
      street: "Avenida Paulista",
      number: 1000,
      additionalInfo: "Apto 52",
      neighborhood: "Bela Vista",
      city: "São Paulo",
      state: "SP",
    },
  };
};
