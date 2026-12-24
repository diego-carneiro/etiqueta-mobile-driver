import axios from "axios";
import { router } from "expo-router";
import { authStorage } from "./authStorage";
import { queryClient } from "./queryClient";
import { API_BASE_URL } from "../config/env";

export { API_BASE_URL };

/** Rotas públicas: um 401/400/404 nelas é erro de credencial, não sessão expirada. */
const PUBLIC_ENDPOINTS = ["/customers/login", "/auth/password-recovery"];

const isPublicEndpoint = (url?: string) =>
  !!url && PUBLIC_ENDPOINTS.some((endpoint) => url.startsWith(endpoint));

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 20000,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

api.interceptors.request.use(async (config) => {
  if (isPublicEndpoint(config.url)) {
    return config;
  }

  const token = await authStorage.getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

/** Evita vários redirecionamentos quando várias requisições falham juntas. */
let isHandlingUnauthorized = false;

export const endSession = async () => {
  await authStorage.clear();
  queryClient.clear();
};

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const hadToken = !!error.config?.headers?.Authorization;
    if (
      error.response?.status === 401 &&
      hadToken &&
      !isPublicEndpoint(error.config?.url) &&
      !isHandlingUnauthorized
    ) {
      isHandlingUnauthorized = true;
      try {
        await endSession();
        router.replace("/(auth)/login");
      } finally {
        isHandlingUnauthorized = false;
      }
    }

    return Promise.reject(error);
  },
);

export default api;
