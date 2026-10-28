import { keepPreviousData, useMutation, useQuery } from "@tanstack/react-query";
import {
  getCurrentCustomer,
  getCustomerById,
  getCustomerData,
  type GetCustomersParams,
  uploadCustomerProfilePhoto,
  type UploadCustomerProfilePhotoParams,
} from "../services/customerService";

export const useCustomer = ({ page, pageSize }: GetCustomersParams) =>
  useQuery({
    queryKey: ["customers", page, pageSize],
    queryFn: () => getCustomerData({ page, pageSize }),
    placeholderData: keepPreviousData,
  });

export const useCustomerById = (customerId: string) =>
  useQuery({
    queryKey: ["customer", customerId],
    queryFn: () => getCustomerById(customerId),
    enabled: !!customerId,
  });

export const useCurrentCustomer = () =>
  useQuery({
    queryKey: ["customerMe"],
    queryFn: getCurrentCustomer,
  });

export const useUploadCustomerProfilePhoto = () =>
  useMutation({
    mutationFn: (params: UploadCustomerProfilePhotoParams) =>
      uploadCustomerProfilePhoto(params),
  });
