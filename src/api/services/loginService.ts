import api from "../axios";

export type CustomerLoginParams = {
  email: string;
  password: string;
};

export type CustomerLoginResponse = {
  id: string;
  username: string;
  email: string;
  token: string;
  sessionTimeout: number;
  isActive: boolean;
  approvalStatus: number;
  approvalStatusDescription: string;
};

export const customerLogin = async (
  params: CustomerLoginParams,
): Promise<CustomerLoginResponse> => {
  const response = await api.post("/customers/login", params);
  return response.data;
};
