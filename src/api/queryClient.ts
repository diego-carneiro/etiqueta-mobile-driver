import { AppState, Platform, type AppStateStatus } from "react-native";
import { focusManager, QueryClient } from "@tanstack/react-query";
import { isAxiosError } from "axios";

/** Não adianta repetir erro do cliente (4xx): só falha de rede ou 5xx. */
const shouldRetry = (failureCount: number, error: unknown) => {
  if (failureCount >= 2) return false;
  if (isAxiosError(error)) {
    const status = error.response?.status;
    if (status && status >= 400 && status < 500) return false;
  }
  return true;
};

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: shouldRetry,
      staleTime: 1000 * 60,
      gcTime: 1000 * 60 * 10,
    },
    mutations: {
      retry: 0,
    },
  },
});

/**
 * No React Native não existe "window focus": o TanStack Query passa a
 * considerar o app focado quando ele volta para o primeiro plano, e
 * refaz as queries vencidas (ex.: a loja registrou uma troca enquanto o
 * app estava em segundo plano).
 */
if (Platform.OS !== "web") {
  AppState.addEventListener("change", (status: AppStateStatus) => {
    focusManager.setFocused(status === "active");
  });
}
