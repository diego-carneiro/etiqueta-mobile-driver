import api from "../axios";

/** SupportContactSettingDTO */
export interface SupportContact {
  phoneNumber: string | null;
}

/**
 * GET /systemSettings/supportContact — Policy: Bearer. Telefone de suporte
 * único (global). 404 quando ainda não foi configurado pelo admin.
 */
export const getSupportContact = async (): Promise<SupportContact | null> => {
  try {
    const { data } = await api.get<SupportContact>("/systemSettings/supportContact");
    return data;
  } catch (error: any) {
    if (error?.response?.status === 404) return null;
    throw error;
  }
};
