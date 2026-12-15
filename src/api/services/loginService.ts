import api from "../axios";
import type { ApprovalStatus } from "../types/enums";

/** LoginRequestModel */
export type CustomerLoginParams = {
  email: string;
  password: string;
};

/**
 * LoginWithApprovalReturnModel (POST /customers/login)
 * - WaitingApproval: 200 com isActive = false → tela de pendente.
 * - Rejected: o backend responde 400 e não faz login.
 */
export type CustomerLoginResponse = {
  id: string;
  username: string | null;
  email: string | null;
  token: string | null;
  /** Em minutos. */
  sessionTimeout: number;
  isActive: boolean;
  approvalStatus: ApprovalStatus;
  approvalStatusDescription: string | null;
};

export const customerLogin = async (
  params: CustomerLoginParams,
): Promise<CustomerLoginResponse> => {
  const response = await api.post<CustomerLoginResponse>("/customers/login", params);
  return response.data;
};

/**
 * POST /auth/password-recovery — envia um código de 6 caracteres por e-mail
 * (vale 30 min). Sempre retorna 204, mesmo p/ e-mail inexistente; 429 se
 * houver muitas tentativas.
 */
export const requestPasswordRecovery = async (email: string): Promise<void> => {
  await api.post("/auth/password-recovery", { email });
};

/**
 * POST /auth/password-recovery/confirm — 204 no sucesso; 400 com mensagem em
 * texto puro se o código for inválido ou a senha não seguir a política.
 */
export const confirmPasswordRecovery = async (params: {
  email: string;
  code: string;
  newPassword: string;
}): Promise<void> => {
  await api.post("/auth/password-recovery/confirm", params);
};
