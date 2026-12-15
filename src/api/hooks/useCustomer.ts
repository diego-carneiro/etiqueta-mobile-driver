import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  changeCustomerPassword,
  deleteCustomer,
  getCurrentCustomer,
  updateCustomer,
  type Customer,
  type CustomerUpdateParams,
  uploadCustomerProfilePhoto,
  type UploadCustomerProfilePhotoParams,
} from "../services/customerService";
import { queryKeys } from "../queryKeys";
import { endSession } from "../axios";

/** @deprecated use queryKeys.customer.me() */
export const CURRENT_CUSTOMER_QUERY_KEY = queryKeys.customer.me();

/**
 * GET /customers/me — fonte única dos dados do motorista: perfil, veículos
 * e etiquetas (vehicles[].labels). Home, Veículo, Histórico e Perfil leem
 * esta mesma query, então uma única requisição abastece todas as telas.
 */
export const useCurrentCustomer = <TData = Customer>(options?: {
  enabled?: boolean;
  refetchInterval?: number | false | ((data: Customer | undefined) => number | false);
  select?: (data: Customer) => TData;
}) =>
  useQuery({
    queryKey: queryKeys.customer.me(),
    queryFn: getCurrentCustomer,
    enabled: options?.enabled ?? true,
    select: options?.select,
    refetchInterval: (query) => {
      const interval = options?.refetchInterval;
      return typeof interval === "function" ? interval(query.state.data) : (interval ?? false);
    },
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
      queryClient.invalidateQueries({ queryKey: queryKeys.customer.me() }),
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
      queryClient.invalidateQueries({ queryKey: queryKeys.customer.me() }),
  });
};

/** Exclui a conta (exclusão lógica) e encerra a sessão local. */
export const useDeleteAccount = () =>
  useMutation({
    mutationFn: (customerId: string) => deleteCustomer(customerId),
    onSuccess: () => endSession(),
  });
