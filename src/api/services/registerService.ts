import api from "../axios";

export type CustomerRegisterParams = {
  name: string;
  email: string;
  password: string;
  phoneNumber: string;
  vehicle: {
    licensePlate: string;
    brand: string;
    model: string;
    year: number;
  };
  address: {
    postalCode: string;
    street: string;
    number: number;
    additionalInfo: string;
    neighborhood: string;
    city: string;
    state: string;
  };
  customerTaxId: string;
};

export const registerCustomer = async (params: CustomerRegisterParams) => {
  const { data } = await api.post("/customers", params);
  return data;
};
