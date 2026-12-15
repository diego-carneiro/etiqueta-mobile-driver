import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  createVehicle,
  updateVehicle,
  type Vehicle,
  type VehicleParams,
} from "../services/carsService";
import { queryKeys } from "../queryKeys";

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
      queryClient.invalidateQueries({ queryKey: queryKeys.customer.me() }),
  });
};

/** PUT é substituição total: passe o veículo atual e só o que muda. */
export const useUpdateVehicle = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      vehicle,
      changes,
    }: {
      vehicle: Vehicle;
      changes: Partial<VehicleParams>;
    }) => updateVehicle(vehicle, changes),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: queryKeys.customer.me() }),
  });
};
