import type { Customer } from "../api/services/customerService";
import type { Vehicle } from "../api/services/carsService";
import type { Label, LabelItem } from "../api/services/labelsService";
import { ApprovalStatus } from "../api/types/enums";

/**
 * Cenários do mock, escolhidos pelo e-mail digitado no login:
 *  - contém "pendente"   → cadastro aguardando aprovação (aprova na 2ª verificação)
 *  - contém "rejeitado"  → login recusado com 400 (cliente rejeitado)
 *  - contém "semveiculo" → aprovado, mas sem veículos (estado vazio)
 *  - contém "atrasado"   → aprovado, com manutenção atrasada na Home
 *  - qualquer outro      → motorista aprovado com 2 veículos e histórico
 */
export type MockScenario =
  | "approved"
  | "pending"
  | "rejected"
  | "noVehicle"
  | "overdue";

export const resolveScenario = (email: string): MockScenario => {
  const value = email.toLowerCase();
  if (value.includes("pendente")) return "pending";
  if (value.includes("rejeitado")) return "rejected";
  if (value.includes("semveiculo")) return "noVehicle";
  if (value.includes("atrasado")) return "overdue";
  return "approved";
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

const ITEM_SEEDS: Record<string, ItemSeed> = {
  oleoMotor: {
    type: "Óleo motor",
    serviceId: 1,
    brand: "Lubrax",
    viscosity: "5W30",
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
  filtroCabine: {
    type: "Filtro de cabine",
    serviceId: 5,
    brand: "Wega",
    specification: "AKX 1956",
    intervalDays: 365,
    intervalKm: 15000,
  },
  oleoCambio: {
    type: "Óleo de câmbio",
    serviceId: 6,
    brand: "Mobil",
    viscosity: "75W90",
    specification: "GL-4",
    intervalDays: 730,
    intervalKm: 40000,
  },
  arrefecimento: {
    type: "Arrefecimento",
    serviceId: 7,
    brand: "Paraflu",
    specification: "Orgânico",
    intervalDays: 730,
    intervalKm: 40000,
  },
  oleoFreio: {
    type: "Óleo de freio",
    serviceId: 8,
    brand: "Bosch",
    specification: "DOT 4",
    intervalDays: 730,
    intervalKm: 30000,
  },
};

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
  items: (keyof typeof ITEM_SEEDS)[],
  nextInDays?: number,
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
      buildItem(id, ITEM_SEEDS[key], daysAgo, mileage, nextInDays),
    ),
  };
};

const buildVehicle = (
  partial: Pick<Vehicle, "licensePlate" | "brand" | "model" | "year" | "isMain">,
  currentMileage: number | null,
): Vehicle => ({
  id: nextId("vehicle"),
  customerId: MOCK_CUSTOMER_ID,
  currentMileage,
  approvalStatus: ApprovalStatus.Approved,
  approvalStatusDescription: "Approved",
  approvedByEmployeeId: "mock-employee",
  approvalDate: daysFromNow(-400),
  createdAt: daysFromNow(-420),
  lastEvaluationDate: null,
  lastEvaluationMileage: null,
  labels: [],
  ...partial,
});

export const buildCustomer = (scenario: MockScenario): Customer => {
  idSeq = 0;

  const main = buildVehicle(
    {
      licensePlate: "BRA2E19",
      brand: "Volkswagen",
      model: "Gol",
      year: 2020,
      isMain: true,
    },
    58400,
  );
  const second = buildVehicle(
    {
      licensePlate: "ABC1234",
      brand: "Fiat",
      model: "Strada",
      year: 2017,
      isMain: false,
    },
    121300,
  );

  const overdue = scenario === "overdue";
  main.labels = [
    // Etiqueta mais recente: define o contador da Home e o detalhe do veículo.
    buildLabel(
      main,
      overdue ? 195 : 160,
      58000,
      "Auto Center Mock",
      "João Silva",
      ["oleoMotor", "filtroOleo", "filtroAr", "filtroCabine"],
      overdue ? -15 : 20,
    ),
    buildLabel(main, 340, 48000, "Posto Mock BR", "Maria Souza", [
      "oleoMotor",
      "filtroOleo",
      "filtroCombustivel",
    ]),
    buildLabel(main, 520, 38200, "Auto Center Mock", "João Silva", [
      "oleoMotor",
      "oleoCambio",
      "arrefecimento",
      "oleoFreio",
    ]),
  ];
  second.labels = [
    buildLabel(second, 210, 120100, "Oficina Mock", "Carlos Lima", [
      "oleoMotor",
      "filtroOleo",
    ], -30),
  ];

  const status =
    scenario === "pending" ? ApprovalStatus.WaitingApproval : ApprovalStatus.Approved;

  return {
    id: MOCK_CUSTOMER_ID,
    name: "Motorista Mock",
    email: "motorista@mock.com",
    phoneNumber: "11999998888",
    isActive: status === ApprovalStatus.Approved,
    approvalStatus: status,
    approvalStatusDescription: ApprovalStatus[status],
    hasProfilePhoto: false,
    lastCompany: { id: "mock-company", name: "Auto Center Mock" },
    vehicles: scenario === "noVehicle" ? [] : [main, second],
    address: {
      id: "mock-address",
      postalCode: "01310100",
      street: "Avenida Paulista",
      number: 1000,
      additionalInfo: "Conjunto 12",
      neighborhood: "Bela Vista",
      city: "São Paulo",
      state: "SP",
    },
  };
};
