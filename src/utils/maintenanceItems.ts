import type { LabelItem } from "@/src/api/services/labelsService";

/**
 * MaintenanceItemTypeEnum (GET /reference-data/enums/maintenanceItemType).
 *
 * O app identifica o item pelo número (`maintenanceType`, ou
 * `providedServiceId`, que usa os mesmos valores) e mostra os nomes do
 * canvas. `maintenanceTypeName` (em português, ex.: "Óleo do motor") fica
 * como alternativa quando o número não vem.
 */
export enum MaintenanceItemType {
  EngineOil = 1,
  OilFilter = 2,
  GearboxOil = 3,
  SteeringFluid = 4,
  BrakeFluid = 5,
  CoolantLiquid = 6,
  AirFilter = 7,
  FuelFilter = 8,
  CabinFilter = 9,
  DifferentialOil = 10,
  TransferCaseOil = 11,
}

/** Nomes exibidos ao motorista (os do canvas, quando existem). */
export const MAINTENANCE_ITEM_LABELS: Record<MaintenanceItemType, string> = {
  [MaintenanceItemType.EngineOil]: "Óleo motor",
  [MaintenanceItemType.OilFilter]: "Filtro óleo motor",
  [MaintenanceItemType.GearboxOil]: "Óleo câmbio",
  [MaintenanceItemType.SteeringFluid]: "Fluido de direção",
  [MaintenanceItemType.BrakeFluid]: "Óleo de freio",
  [MaintenanceItemType.CoolantLiquid]: "Arrefecimento",
  [MaintenanceItemType.AirFilter]: "Filtro de ar",
  [MaintenanceItemType.FuelFilter]: "Filtro combustível",
  [MaintenanceItemType.CabinFilter]: "Filtro cabine",
  [MaintenanceItemType.DifferentialOil]: "Óleo diferencial",
  [MaintenanceItemType.TransferCaseOil]: "Óleo caixa de transferência",
};

/** Os 8 itens sempre listados na tela Veículo, na ordem do canvas. */
export const VEHICLE_SCREEN_ITEMS: MaintenanceItemType[] = [
  MaintenanceItemType.EngineOil,
  MaintenanceItemType.OilFilter,
  MaintenanceItemType.AirFilter,
  MaintenanceItemType.FuelFilter,
  MaintenanceItemType.CabinFilter,
  MaintenanceItemType.GearboxOil,
  MaintenanceItemType.CoolantLiquid,
  MaintenanceItemType.BrakeFluid,
];

const compact = (value: string) => value.replace(/[^a-z]/gi, "").toLowerCase();

const BY_ENGLISH_NAME = new Map<string, MaintenanceItemType>(
  Object.entries(MaintenanceItemType)
    .filter(([, value]) => typeof value === "number")
    .map(([name, value]) => [compact(name), value as MaintenanceItemType]),
);

/** Nomes em português que a API manda em `maintenanceTypeName`. */
const API_NAMES: Record<string, MaintenanceItemType> = {
  "Óleo do motor": MaintenanceItemType.EngineOil,
  "Filtro de óleo": MaintenanceItemType.OilFilter,
  "Óleo do câmbio": MaintenanceItemType.GearboxOil,
  "Fluido da direção": MaintenanceItemType.SteeringFluid,
  "Fluido de freio": MaintenanceItemType.BrakeFluid,
  "Líquido de arrefecimento": MaintenanceItemType.CoolantLiquid,
  "Filtro de ar": MaintenanceItemType.AirFilter,
  "Filtro de combustível": MaintenanceItemType.FuelFilter,
  "Filtro de cabine": MaintenanceItemType.CabinFilter,
  "Óleo do diferencial": MaintenanceItemType.DifferentialOil,
  "Óleo da caixa de transferência": MaintenanceItemType.TransferCaseOil,
};

/** Tipo do item aplicado: pelo número; se não vier, pelo nome (pt-BR ou inglês). */
export const getMaintenanceType = (item: LabelItem): MaintenanceItemType | null => {
  for (const id of [item.maintenanceType, item.providedServiceId]) {
    if (id != null && id in MAINTENANCE_ITEM_LABELS) return id as MaintenanceItemType;
  }
  const name = item.maintenanceTypeName ?? "";
  return API_NAMES[name.trim()] ?? BY_ENGLISH_NAME.get(compact(name)) ?? null;
};

/** Nome do item em português. */
export const getMaintenanceLabel = (item: LabelItem): string => {
  const type = getMaintenanceType(item);
  return type ? MAINTENANCE_ITEM_LABELS[type] : (item.maintenanceTypeName ?? "Item");
};

/** "Reviewed" | "Expired" no contrato atual; `isExpired` no modo legado. */
export const isLabelItemExpired = (item: LabelItem) =>
  item.status ? item.status.toLowerCase() === "expired" : item.isExpired;
