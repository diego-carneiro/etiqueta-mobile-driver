import type { LabelItem } from "@/src/api/services/labelsService";

/**
 * MaintenanceItemTypeEnum (GET /reference-data/enums/maintenanceItemType).
 *
 * A API manda `maintenanceTypeName` em inglês ("Engine Oil"), então o app
 * identifica o item pelo número: `providedServiceId` usa os mesmos valores
 * do enum. O nome em inglês fica como alternativa, caso o id não venha.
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

/** Tipo do item aplicado: pelo id; se não houver, pelo nome em inglês. */
export const getMaintenanceType = (item: LabelItem): MaintenanceItemType | null => {
  if (item.providedServiceId in MAINTENANCE_ITEM_LABELS) {
    return item.providedServiceId as MaintenanceItemType;
  }
  return BY_ENGLISH_NAME.get(compact(item.maintenanceTypeName ?? "")) ?? null;
};

/** Nome do item em português. */
export const getMaintenanceLabel = (item: LabelItem): string => {
  const type = getMaintenanceType(item);
  return type ? MAINTENANCE_ITEM_LABELS[type] : (item.maintenanceTypeName ?? "Item");
};

/** "Reviewed" | "Expired" no contrato atual; `isExpired` no modo legado. */
export const isLabelItemExpired = (item: LabelItem) =>
  item.status ? item.status.toLowerCase() === "expired" : item.isExpired;
