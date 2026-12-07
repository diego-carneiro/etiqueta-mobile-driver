import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  changeCustomerPassword,
  getCurrentCustomer,
  updateCustomer,
  type CustomerUpdateParams,
  uploadCustomerProfilePhoto,
  type UploadCustomerProfilePhotoParams,
} from "../services/customerService";

export const CURRENT_CUSTOMER_QUERY_KEY = ["customerMe"] as const;

export const useCurrentCustomer = (options?: { enabled?: boolean }) =>
  useQuery({
    queryKey: CURRENT_CUSTOMER_QUERY_KEY,
    queryFn: getCurrentCustomer,
    enabled: options?.enabled ?? true,
  });

export const useUpdateCustomer = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      customerId,
      params,
    }: {
      customerId: string;
      params: CustomerUpdateParams;
    }) => updateCustomer(customerId, params),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: CURRENT_CUSTOMER_QUERY_KEY }),
  });
};

export const useChangeCustomerPassword = () =>
  useMutation({
    mutationFn: ({
      customerId,
      newPassword,
    }: {
      customerId: string;
      newPassword: string;
    }) => changeCustomerPassword(customerId, newPassword),
  });

export const useUploadCustomerProfilePhoto = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (params: UploadCustomerProfilePhotoParams) =>
      uploadCustomerProfilePhoto(params),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: CURRENT_CUSTOMER_QUERY_KEY }),
  });
};
