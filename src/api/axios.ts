import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { router } from "expo-router";
import { AUTH_STORAGE_KEYS, authStorage } from "./authStorage";
import { queryClient } from "./queryClient";
import { MOCK_MODE } from "../mock/config";
import { mockAdapter } from "../mock/adapter";

export const API_BASE_URL = "https://etiqueta-back-production.up.railway.app";

/** Rotas públicas: um 401/400 nelas é erro de credencial, não sessão expirada. */
const PUBLIC_ENDPOINTS = ["/customers/login", "/auth/password-recovery"];

const isPublicEndpoint = (url?: string) =>
  !!url && PUBLIC_ENDPOINTS.some((endpoint) => url.startsWith(endpoint));

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    "Content-Type": "application/json",
  },
  // Modo mock: nenhuma requisição sai do aparelho.
  ...(MOCK_MODE ? { adapter: mockAdapter } : {}),
});

api.interceptors.request.use(async (config) => {
  if (isPublicEndpoint(config.url)) {
    return config;
  }

  const token = await AsyncStorage.getItem(AUTH_STORAGE_KEYS.token);

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401 && !isPublicEndpoint(error.config?.url)) {
      await authStorage.clear();
      queryClient.clear();
      router.replace("/(auth)/login");
    }

    return Promise.reject(error);
  },
);

export default api;
