import api from "../axios";
import type { ApprovalStatus } from "../types/enums";
import type { Label } from "./labelsService";

/** VehicleCreateDTO / VehicleUpdateDTO */
export type VehicleParams = {
  licensePlate: string; // máx. 10
  brand: string; // máx. 100
  model: string; // máx. 200
  year: number;
  isMain: boolean;
};

/** VehicleDTO */
export type Vehicle = {
  id: string;
  customerId: string;
  licensePlate: string | null;
  brand: string | null;
  model: string | null;
  year: number;
  currentMileage: number | null;
  approvalStatus: ApprovalStatus;
  approvalStatusDescription: string | null;
  approvedByEmployeeId: string | null;
  approvalDate: string | null;
  createdAt: string;
  lastEvaluationDate: string | null;
  lastEvaluationMileage: number | null;
  isMain: boolean;
  labels: Label[] | null;
};

/**
 * POST /vehicles — Policy: CustomerOrAdmin. O id do cliente vai no header
 * `customerId` (não no corpo).
 */
export const createVehicle = async (
  customerId: string,
  params: VehicleParams,
): Promise<Vehicle> => {
  const response = await api.post("/vehicles", params, {
    headers: { customerId },
  });
  return response.data;
};

/** PUT /vehicles/{vehicleId} — Policy: CustomerOrAdmin. Retorna 204. */
export const updateVehicle = async (
  vehicleId: string,
  params: VehicleParams,
): Promise<void> => {
  await api.put(`/vehicles/${vehicleId}`, params);
};

// GET /vehicles/{vehicleId}, GET /vehicles/{licensePlate} e GET /vehicles/lookup
// são EmployeeCompanyOrAdmin: retornam 403 para o motorista. Os veículos do
// motorista chegam por GET /customers/me (campo `vehicles`).
