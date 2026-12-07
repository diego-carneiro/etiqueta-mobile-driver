import api from "../axios";
import type { Customer } from "./customerService";

/** CustomerVehicleCreateDTO */
export type CustomerRegisterVehicle = {
  licensePlate: string; // máx. 10
  brand: string; // máx. 100
  model: string; // máx. 200
  year: number;
};

/** AddressCreateDTO */
export type CustomerRegisterAddress = {
  postalCode: string; // máx. 10
  street: string; // máx. 200
  number: number;
  additionalInfo: string; // máx. 500
  neighborhood: string; // máx. 200
  city: string; // máx. 100
  state: string; // máx. 2
};

/**
 * CustomerCreateDTO (POST /customers)
 *
 * `taxId` deve ir SEM formatação (apenas dígitos): a busca do funcionário em
 * GET /customers/pending-approval?taxId= usa o CPF sem formatação. Um CPF
 * salvo com pontos/hífen nunca é encontrado e o cliente fica sem aprovação.
 * `customerTaxId` é um alias write-only do mesmo campo; enviamos os dois com
 * o mesmo valor por compatibilidade.
 */
export type CustomerRegisterParams = {
  name: string; // máx. 200
  email: string; // máx. 254
  password: string; // máx. 128
  phoneNumber: string; // máx. 20
  taxId: string; // máx. 14
  vehicle: CustomerRegisterVehicle;
  address: CustomerRegisterAddress;
};

export const registerCustomer = async (
  params: CustomerRegisterParams,
): Promise<Customer> => {
  const { data } = await api.post("/customers", {
    ...params,
    customerTaxId: params.taxId,
  });
  return data;
};
