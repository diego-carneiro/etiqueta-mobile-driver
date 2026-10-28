import api from "../axios";
import type { Label } from "./labelsService";

export type VehicleParams = {
  licensePlate: string;
  brand: string;
  model: string;
  year: number;
  isMain: boolean;
};

export type Vehicle = {
  id: string;
  customerId: string;
  licensePlate: string;
  brand: string;
  model: string;
  year: number;
  currentMileage: number;
  approvalStatus: number;
  approvalStatusDescription: string;
  approvedByEmployeeId?: string;
  approvalDate?: string;
  createdAt: string;
  lastEvaluationDate?: string;
  lastEvaluationMileage?: number;
  isMain: boolean;
  labels: Label[];
};

export const createVehicle = async (customerId: string, params: VehicleParams) => {
  const response = await api.post("/vehicles", params, {
    headers: { customerId },
  });
  return response.data;
};

export const getVehicleById = async (vehicleId: string): Promise<Vehicle> => {
  const response = await api.get(`/vehicles/${vehicleId}`);
  return response.data;
};

export const getVehicleByPlate = async (
  licensePlate: string,
): Promise<Vehicle> => {
  const response = await api.get(`/vehicles/${licensePlate}`);
  console.log(response.data);

  return response.data;
};
