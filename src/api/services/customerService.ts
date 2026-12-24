import api from "../axios";
import type { ApprovalStatus } from "../types/enums";
import type { Vehicle } from "./carsService";

export type CustomerVehicle = Vehicle;

/** AddressDTO */
export interface CustomerAddress {
  id: string;
  postalCode: string | null;
  street: string | null;
  number: number;
  additionalInfo: string | null;
  neighborhood: string | null;
  city: string | null;
  state: string | null;
}

/** CustomerLastCompanyDTO */
export interface CustomerLastCompany {
  id: string;
  name: string | null;
}

/** CustomerDTO (GET /customers/me) */
export interface Customer {
  id: string;
  name: string | null;
  email: string | null;
  /** CPF (somente dígitos). Imutável: não existe em CustomerUpdateDTO. */
  taxId: string | null;
  phoneNumber: string | null;
  isActive: boolean;
  approvalStatus: ApprovalStatus;
  approvalStatusDescription: string | null;
  /** Data em que a loja aprovou o cadastro (null enquanto pendente). */
  approvalDate?: string | null;
  hasProfilePhoto: boolean;
  /** Cadastro feito pela loja e ainda não assumido no app (não loga). */
  isPreRegistered?: boolean;
  lastCompany?: CustomerLastCompany | null;
  vehicles: CustomerVehicle[] | null;
  address?: CustomerAddress | null;
}

/** CustomerUpdateDTO (PUT /customers/{customerId}) */
export interface CustomerUpdateParams {
  name?: string;
  email?: string;
  phoneNumber?: string;
  address?: Omit<CustomerAddress, "id">;
}

/**
 * GET /customers/me — único endpoint de leitura de cliente liberado para o
 * perfil Customer. GET /customers e GET /customers/{id} retornam 403 para o
 * motorista (Policy: Employee, Company, Admin), por isso não são usados aqui.
 */
export const getCurrentCustomer = async (): Promise<Customer> => {
  const response = await api.get<Customer>("/customers/me");
  return response.data;
};

export const updateCustomer = async (
  customerId: string,
  params: CustomerUpdateParams,
): Promise<void> => {
  await api.put(`/customers/${customerId}`, params);
};

/** PATCH /customers/{customerId}/password — corpo é uma string JSON pura. */
export const changeCustomerPassword = async (
  customerId: string,
  newPassword: string,
): Promise<void> => {
  await api.patch(
    `/customers/${customerId}/password`,
    JSON.stringify(newPassword),
  );
};

/**
 * DELETE /customers/{customerId} — Policy: CustomerOrAdmin. Exclusão lógica
 * (isActive = false): depois disso o login responde 400 "conta desativada".
 */
export const deleteCustomer = async (customerId: string): Promise<void> => {
  await api.delete(`/customers/${customerId}`);
};

/**
 * GET /customers/{customerId}/profile-photo (binário, exige Bearer).
 * Só o próprio cliente (além de loja/funcionário e admin) lê a foto: outro
 * cliente recebe 403 e sem foto é 404. O Content-Type é o do arquivo enviado.
 * `version` muda a URL depois de um upload, para o <Image> não reaproveitar
 * a foto antiga do cache.
 */
export const getCustomerProfilePhotoUrl = (
  baseUrl: string,
  customerId: string,
  version?: number | string,
) =>
  `${baseUrl}/customers/${customerId}/profile-photo${version ? `?v=${version}` : ""}`;

export interface UploadCustomerProfilePhotoParams {
  customerId: string;
  imageUri: string;
  fileName?: string;
  mimeType?: string;
}

/** PATCH /customers/{customerId}/profile-photo (multipart, campo `photo`). Retorna 204. */
export const uploadCustomerProfilePhoto = async ({
  customerId,
  imageUri,
  fileName,
  mimeType,
}: UploadCustomerProfilePhotoParams): Promise<void> => {
  const formData = new FormData();
  const resolvedMimeType = mimeType ?? "image/jpeg";
  // A API devolve a foto com o Content-Type do envio: nome e tipo coerentes.
  const extension = resolvedMimeType.split("/")[1]?.replace("jpeg", "jpg") || "jpg";
  const resolvedFileName = fileName ?? `profile-${Date.now()}.${extension}`;

  formData.append("photo", {
    uri: imageUri,
    name: resolvedFileName,
    type: resolvedMimeType,
  } as any);

  await api.patch(`/customers/${customerId}/profile-photo`, formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
};
