import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  ApprovalStatus,
  isApproved,
  parseApprovalStatus,
} from "./types/enums";

export const AUTH_STORAGE_KEYS = {
  token: "userToken",
  userId: "userId",
  username: "username",
  approvalStatus: "approvalStatus",
  approvalStatusDescription: "approvalStatusDescription",
} as const;

export const authStorage = {
  setToken: async (token: string) => {
    await AsyncStorage.setItem(AUTH_STORAGE_KEYS.token, token);
  },
  getToken: async () => {
    return AsyncStorage.getItem(AUTH_STORAGE_KEYS.token);
  },
  setUserId: async (id: string) => {
    await AsyncStorage.setItem(AUTH_STORAGE_KEYS.userId, id);
  },
  getUserId: async () => {
    return AsyncStorage.getItem(AUTH_STORAGE_KEYS.userId);
  },
  setUsername: async (username: string) => {
    await AsyncStorage.setItem(AUTH_STORAGE_KEYS.username, username);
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
      AUTH_STORAGE_KEYS.token,
      AUTH_STORAGE_KEYS.userId,
      AUTH_STORAGE_KEYS.username,
      AUTH_STORAGE_KEYS.approvalStatus,
      AUTH_STORAGE_KEYS.approvalStatusDescription,
      "userData",
    ]);
  },
};

export { isApproved as isApprovalStatusApproved };
