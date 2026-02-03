import api from "../axios";

type LoginParams = {
  email: string;
  password: string;
};

export const customerLogin = async (params: LoginParams) => {
  const response = await api.post("/customer/login", params);
  return response.data;
};
