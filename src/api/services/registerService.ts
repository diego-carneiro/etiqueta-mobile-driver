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
 * CustomerCreateDTO (POST /customers) — público.
 *
 * - `taxId`: é o CPF do motorista (11 dígitos; CNPJ é rejeitado). Enviamos
 *   só dígitos. O alias `customerTaxId` não é usado: `taxId` é o campo oficial.
 *   O CPF é só de escrita: nenhuma resposta da API devolve o taxId do cliente.
 * - `password`: mín. 8, com maiúscula, minúscula e número (PasswordPolicies).
 * - Erros de duplicidade chegam como string: "E-mail already registered.",
 *   "TaxId already registered.".
 */
export type CustomerRegisterParams = {
  name: string; // máx. 200
  email: string; // máx. 254
  password: string; // máx. 128
  phoneNumber: string; // máx. 20
  /** CPF, somente dígitos. */
  taxId: string; // máx. 14
  vehicle: CustomerRegisterVehicle;
  address: CustomerRegisterAddress;
};

export const registerCustomer = async (
  params: CustomerRegisterParams,
): Promise<Customer> => {
  const { data } = await api.post<Customer>("/customers", params);
  return data;
};
