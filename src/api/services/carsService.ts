import api from "../axios";
import type { ApprovalStatus, FuelType } from "../types/enums";
import type { Label } from "./labelsService";

/** VehicleCreateDTO / VehicleUpdateDTO */
export type VehicleParams = {
  licensePlate: string; // máx. 10
  brand: string; // máx. 100
  model: string; // máx. 200
  year: number;
  color?: string | null; // máx. 30
  fuelType?: FuelType;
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
  color: string | null;
  fuelType: FuelType | null;
  fuelTypeDescription: string | null;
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
 * `customerId` (não no corpo). O veículo nasce WaitingApproval, e
 * `isMain: true` responde 400 se o cliente já tiver um veículo principal.
 */
export const createVehicle = async (
  customerId: string,
  params: VehicleParams,
): Promise<Vehicle> => {
  const response = await api.post<Vehicle>("/vehicles", params, {
    headers: { customerId },
  });
  return response.data;
};

/**
 * PUT /vehicles/{vehicleId} — Policy: CustomerOrAdmin. Retorna 204.
 *
 * É SUBSTITUIÇÃO TOTAL: campo omitido vira vazio/false no servidor. Por isso
 * recebe o veículo atual e as mudanças, e sempre envia o objeto completo.
 */
export const updateVehicle = async (
  current: Vehicle,
  changes: Partial<VehicleParams>,
): Promise<void> => {
  const body: VehicleParams = {
    licensePlate: current.licensePlate ?? "",
    brand: current.brand ?? "",
    model: current.model ?? "",
    year: current.year,
    color: current.color,
    ...(current.fuelType ? { fuelType: current.fuelType } : {}),
    isMain: current.isMain,
    ...changes,
  };
  await api.put(`/vehicles/${current.id}`, body);
};

// GET /vehicles/{vehicleId}, GET /vehicles/{licensePlate} e GET /vehicles/lookup
// são EmployeeCompanyOrAdmin: retornam 403 para o motorista. Os veículos do
// motorista chegam por GET /customers/me (campo `vehicles`).
