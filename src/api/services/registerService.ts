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
 * - `taxId`: é o CPF do motorista (11 dígitos, com dígito verificador
 *   conferido pela API; CNPJ é rejeitado). Enviamos só dígitos e o CPF volta
 *   em `taxId` no GET /customers/me.
 * - `password`: mín. 8, com maiúscula, minúscula e número (PasswordPolicies).
 * - A API valida também e-mail, placa (formato e duplicada), ano e
 *   combustível. Erros vêm no envelope { message, errorCode, errors[] }.
 * - `vehicle.color` e `vehicle.fuelType` são opcionais e não estão no
 *   layout aprovado do cadastro (C05), por isso não são enviados.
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
