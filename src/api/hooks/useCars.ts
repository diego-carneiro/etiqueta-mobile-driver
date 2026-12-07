import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  createVehicle,
  updateVehicle,
  type VehicleParams,
} from "../services/carsService";
import { CURRENT_CUSTOMER_QUERY_KEY } from "./useCustomer";

export const useCreateVehicle = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      customerId,
      params,
    }: {
      customerId: string;
      params: VehicleParams;
    }) => createVehicle(customerId, params),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: CURRENT_CUSTOMER_QUERY_KEY }),
  });
};

export const useUpdateVehicle = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      vehicleId,
      params,
    }: {
      vehicleId: string;
      params: VehicleParams;
    }) => updateVehicle(vehicleId, params),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: CURRENT_CUSTOMER_QUERY_KEY }),
  });
};
