import api from "../axios";
import type { PaginatedResponse } from "../types/paginated-response";
import type { Vehicle } from "./carsService";

export type CustomerVehicle = Vehicle;

export interface CustomerAddress {
  id: string;
  postalCode: string;
  street: string;
  number: number;
  additionalInfo: string;
  neighborhood: string;
  city: string;
  state: string;
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  phoneNumber: string;
  isActive: boolean;
  approvalStatus: number;
  approvalStatusDescription: string;
  hasProfilePhoto: boolean;
  vehicles: CustomerVehicle[];
  address?: CustomerAddress;
}

export interface CustomersResponse extends PaginatedResponse<Customer> {
  approvedCount: number;
  pendingCount: number;
  rejectedCount: number;
}

export interface GetCustomersParams {
  page: number;
  pageSize: number;
}

export const getCustomerData = async ({
  page,
  pageSize,
}: GetCustomersParams): Promise<CustomersResponse> => {
  const response = await api.get("/customers", {
    params: { page, pageSize },
  });

  return response.data;
};

export const getCustomerById = async (
  customerId: string,
): Promise<Customer> => {
  const response = await api.get(`/customers/${customerId}`);

  return response.data;
};

export const getCurrentCustomer = async (): Promise<Customer> => {
  const response = await api.get("/customers/me");

  return response.data;
};

export interface UploadCustomerProfilePhotoParams {
  customerId: string;
  imageUri: string;
  fileName?: string;
  mimeType?: string;
}

export const uploadCustomerProfilePhoto = async ({
  customerId,
  imageUri,
  fileName,
  mimeType,
}: UploadCustomerProfilePhotoParams) => {
  const formData = new FormData();
  const resolvedFileName = fileName ?? `profile-${Date.now()}.jpg`;
  const resolvedMimeType = mimeType ?? "image/jpeg";

  formData.append("photo", {
    uri: imageUri,
    name: resolvedFileName,
    type: resolvedMimeType,
  } as any);

  const response = await api.patch(
    `/customers/${customerId}/profile-photo`,
    formData,
    {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    },
  );

  return response.data;
};
