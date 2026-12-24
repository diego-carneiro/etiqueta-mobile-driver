import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  createVehicle,
  updateVehicle,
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

/** PUT parcial: envie só o que muda. `isMain: true` troca o principal. */
export const useUpdateVehicle = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      vehicleId,
      changes,
    }: {
      vehicleId: string;
      changes: Partial<VehicleParams>;
    }) => updateVehicle(vehicleId, changes),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: queryKeys.customer.me() }),
  });
};
