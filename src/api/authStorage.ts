import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  ApprovalStatus,
  isApproved,
  parseApprovalStatus,
} from "./types/enums";

export const AUTH_STORAGE_KEYS = {
  token: "userToken",
  tokenExpiresAt: "userTokenExpiresAt",
  userId: "userId",
  username: "username",
  approvalStatus: "approvalStatus",
  approvalStatusDescription: "approvalStatusDescription",
} as const;

/** Dados de sessão vindos de POST /customers/login. */
export type SessionData = {
  token: string;
  id: string;
  username: string | null;
  /** Sempre em minutos (ver descrição da API). */
  sessionTimeout: number;
  approvalStatus: number | null | undefined;
  approvalStatusDescription: string | null | undefined;
};

/** Margem para não usar um token a segundos de expirar. */
const EXPIRY_MARGIN_MS = 60 * 1000;

export const authStorage = {
  saveSession: async (session: SessionData) => {
    const expiresAt =
      session.sessionTimeout > 0
        ? String(Date.now() + session.sessionTimeout * 60 * 1000)
        : "";
    const approval = parseApprovalStatus(
      session.approvalStatus,
      session.approvalStatusDescription,
    );
    await AsyncStorage.multiSet([
      [AUTH_STORAGE_KEYS.token, session.token],
      [AUTH_STORAGE_KEYS.tokenExpiresAt, expiresAt],
      [AUTH_STORAGE_KEYS.userId, session.id],
      [AUTH_STORAGE_KEYS.username, session.username ?? ""],
      [AUTH_STORAGE_KEYS.approvalStatus, approval === null ? "" : String(approval)],
      [
        AUTH_STORAGE_KEYS.approvalStatusDescription,
        session.approvalStatusDescription ?? "",
      ],
    ]);
  },
  /**
   * Token salvo, ou `null` se não houver ou se já tiver expirado (nesse caso
   * a sessão é apagada e o app volta ao login).
   */
  getToken: async () => {
    const [[, token], [, expiresAt]] = await AsyncStorage.multiGet([
      AUTH_STORAGE_KEYS.token,
      AUTH_STORAGE_KEYS.tokenExpiresAt,
    ]);
    if (!token) return null;
    if (expiresAt && Number(expiresAt) - EXPIRY_MARGIN_MS < Date.now()) {
      await authStorage.clear();
      return null;
    }
    return token;
  },
  getUserId: async () => {
    return AsyncStorage.getItem(AUTH_STORAGE_KEYS.userId);
  },
  getUsername: async () => {
    return AsyncStorage.getItem(AUTH_STORAGE_KEYS.username);
  },
  setApproval: async (
    status: number | null | undefined,
    description: string | null | undefined,
  ) => {
    const parsed = parseApprovalStatus(status, description);
    await AsyncStorage.multiSet([
      [AUTH_STORAGE_KEYS.approvalStatus, parsed === null ? "" : String(parsed)],
      [AUTH_STORAGE_KEYS.approvalStatusDescription, description ?? ""],
    ]);
  },
  /**
   * Lê o status salvo. Sessões antigas só tinham a descrição salva; nesse
   * caso o status é deduzido dela ("Approved", "WaitingApproval"...).
   */
  getApprovalStatus: async (): Promise<ApprovalStatus | null> => {
    const [[, status], [, description]] = await AsyncStorage.multiGet([
      AUTH_STORAGE_KEYS.approvalStatus,
      AUTH_STORAGE_KEYS.approvalStatusDescription,
    ]);
    return parseApprovalStatus(status, description);
  },
  clear: async () => {
    await AsyncStorage.multiRemove([
      ...Object.values(AUTH_STORAGE_KEYS),
      "userData",
    ]);
  },
};

export { isApproved as isApprovalStatusApproved };
