import type { LabelItemStatus } from "../types/enums";

/** LabelItemDTO */
export interface LabelItem {
  id: string;
  labelId: string;
  providedServiceId: number;
  /** MaintenanceItemTypeEnum (mesmo valor de `providedServiceId`). */
  maintenanceType?: number;
  /** Nome em português (ex.: "Óleo do motor"). */
  maintenanceTypeName: string | null;
  lastChangeDate: string;
  lastChangeInKm: number;
  nextChangeDate: string;
  nextChangeInKm: number;
  brand: string | null;
  specification: string | null;
  viscosity: string | null;
  composition: string | null;
  packageType: string | null;
  isExpired: boolean;
  /** "Reviewed" | "Expired"; null quando o backend usa o modo legado. */
  status: LabelItemStatus | string | null;
}

/** LabelDTO */
export interface Label {
  id: string;
  vehicleId: string;
  employeeId: string;
  companyId: string;
  vehicleLicensePlate: string | null;
  employeeName: string | null;
  companyName: string | null;
  createdAt: string;
  mileage: number;
  itemsApplied: LabelItem[] | null;
}

export type LabelsRecord = Label;

// Todos os endpoints de /labels são EmployeeCompanyOrAdmin e retornam 403
// para o motorista. As etiquetas do motorista chegam aninhadas em
// GET /customers/me → vehicles[].labels.
