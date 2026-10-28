import api from "../axios";
import type { PaginatedResponse } from "../types/paginated-response";

export interface LabelItem {
  id: string;
  labelId: string;
  providedServiceId: number;
  maintenanceTypeName: string;
  lastChangeDate: string;
  lastChangeInKm: number;
  nextChangeDate: string;
  nextChangeInKm: number;
  brand: string;
  specification: string;
  viscosity: string;
  composition: string;
  packageType: string;
  isExpired: boolean;
  status: string;
}

export interface Label {
  id: string;
  vehicleId: string;
  employeeId: string;
  companyId: string;
  vehicleLicensePlate: string;
  employeeName: string;
  companyName: string;
  createdAt: string;
  mileage: number;
  itemsApplied: LabelItem[];
}

export type LabelsRecord = Label;

export interface CreateLabelParams {
  vehicleId: string;
  name: string;
  type: string;
  brand: string;
  specification: string;
  lastChangeDate?: string;
  nextChangeDate?: string;
  nextChangeInKm?: number;
}

export interface LabelsParams {
  employeeName?: string;
  vehicleLicensePlate?: string;
  limit?: number;
}

export interface LabelsPaginationHeaders {
  page?: number;
  pageSize?: number;
}

export const createLabel = async (
  params: CreateLabelParams,
): Promise<Label> => {
  const response = await api.post("/labels", params);
  return response.data;
};

export const getLabelsByVehicleId = async (
  vehicleId: string,
): Promise<Label[]> => {
  const response = await api.get(`/labels/${vehicleId}`);
  return response.data;
};

export const getLabelsByEmployeeId = async (
  employeeId: string,
): Promise<LabelsRecord[]> => {
  const response = await api.get(`/labels/${employeeId}`);
  return response.data;
};

export const getLabels = async (
  params: LabelsParams = {},
  paginationHeaders?: LabelsPaginationHeaders,
): Promise<PaginatedResponse<LabelsRecord>> => {
  const response = await api.get("/labels", {
    params,
    headers: {
      ...(paginationHeaders?.page !== undefined
        ? { page: String(paginationHeaders.page) }
        : {}),
      ...(paginationHeaders?.pageSize !== undefined
        ? { pageSize: String(paginationHeaders.pageSize) }
        : {}),
    },
  });
  console.log(response.data);

  return response.data;
};
