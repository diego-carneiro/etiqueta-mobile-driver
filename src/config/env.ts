import Constants from "expo-constants";

/**
 * Configuração de ambiente (branch `api-test`: app ligado ao backend real).
 *
 * As variáveis EXPO_PUBLIC_* são embutidas no bundle no momento do build.
 * No EAS elas vêm do `env` de cada perfil em eas.json; localmente, de um
 * `.env` opcional.
 *
 * - Perfil production (lojas): https://api.etiquetadigital.app (sem Swagger).
 * - Perfis preview e development, e local sem .env: homologação
 *   (https://api-staging.etiquetadigital.app, cópia da produção com dados
 *   simulados e Swagger).
 */
const DEFAULT_API_URL = "https://api-staging.etiquetadigital.app";

export const API_BASE_URL = (process.env.EXPO_PUBLIC_API_URL || DEFAULT_API_URL).replace(
  /\/+$/,
  "",
);

/** Identifica a variante do build ("api"), exibida no Perfil. */
export const APP_VARIANT = process.env.EXPO_PUBLIC_APP_VARIANT || "api";

export const APP_VERSION = Constants.expoConfig?.version ?? "";
