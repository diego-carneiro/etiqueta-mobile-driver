import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { router } from "expo-router";
import { AUTH_STORAGE_KEYS, authStorage } from "./authStorage";
import { queryClient } from "./queryClient";

export const API_BASE_URL = "https://etiqueta-back-production.up.railway.app";

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use(async (config) => {
  const token = await AsyncStorage.getItem(AUTH_STORAGE_KEYS.token);

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      await authStorage.clear();
      queryClient.clear();
      router.replace("/(auth)/login");
    }

    return Promise.reject(error);
  },
);

export default api;
