import { isAxiosError } from "axios";

/**
 * Envelope de erro do backend:
 *   { message, errorCode, errors: ["..."], fields: [{ field, errorCode, message }] }
 * `message`, `errors[]` e `fields[].message` já vêm em português; `errorCode`
 * é curto e estável (ex.: INVALID_CREDENTIALS, POSTAL_CODE_REQUIRED).
 */
export interface ApiFieldError {
  /** Caminho do campo no corpo enviado (ex.: "vehicle.year", "address.postalCode"). */
  field: string;
  errorCode: string;
  message: string;
}

/**
 * Códigos em que o app usa um texto próprio no lugar do texto do backend
 * (mais claro para o motorista ou com a próxima ação).
 */
const MESSAGES_BY_CODE: Record<string, string> = {
  INVALID_CREDENTIALS: "E-mail ou senha inválidos.",
  INVALID_OR_EXPIRED_RECOVERY_CODE: "Código inválido ou expirado. Peça um novo código.",
  E_MAIL_ALREADY_REGISTERED: "Este e-mail já está cadastrado em outra conta.",
};

const body = (error: unknown): Record<string, unknown> | null => {
  const data = isAxiosError(error) ? error.response?.data : null;
  return data && typeof data === "object" ? (data as Record<string, unknown>) : null;
};

const asStrings = (value: unknown): string[] =>
  (Array.isArray(value) ? value : value && typeof value === "object" ? Object.values(value) : [])
    .flat()
    .filter((msg): msg is string => typeof msg === "string" && !!msg.trim())
    .map((msg) => msg.trim());

/** `fields[]` do envelope (vazio se o erro não for de validação). */
export const getApiFieldErrors = (error: unknown): ApiFieldError[] => {
  const fields = body(error)?.fields;
  return Array.isArray(fields)
    ? fields.filter(
        (f): f is ApiFieldError =>
          !!f && typeof f.field === "string" && typeof f.message === "string",
      )
    : [];
};

/** Primeira mensagem de cada campo, pelo caminho (ex.: { "vehicle.year": "..." }). */
export const getApiFieldMessages = (error: unknown): Record<string, string> => {
  const result: Record<string, string> = {};
  for (const { field, message } of getApiFieldErrors(error)) result[field] ??= message;
  return result;
};

/**
 * Extrai uma mensagem legível de um erro do axios. Sem rede, timeout, 429 e
 * 5xx têm texto próprio; nos demais vale o texto do backend (todas as
 * mensagens de `errors[]`, uma por linha, ou `message`).
 */
export const getApiErrorMessage = (error: unknown, fallback: string): string => {
  if (!isAxiosError(error)) {
    return error instanceof Error && error.message ? error.message : fallback;
  }

  if (!error.response) {
    if (error.code === "ECONNABORTED") {
      return "O servidor demorou para responder. Tente novamente.";
    }
    return "Sem conexão com o servidor. Verifique sua internet.";
  }

  const { status, data } = error.response;

  if (status === 429) {
    return "Muitas tentativas seguidas. Aguarde um minuto e tente novamente.";
  }

  if (status >= 500) {
    return "O servidor está com problemas no momento. Tente novamente em instantes.";
  }

  if (typeof data === "string" && data.trim()) return data.trim();

  const payload = body(error);
  if (payload) {
    const code = typeof payload.errorCode === "string" ? payload.errorCode : null;
    if (code && MESSAGES_BY_CODE[code]) return MESSAGES_BY_CODE[code];
    const messages = asStrings(payload.errors);
    if (messages.length) return [...new Set(messages)].join("\n");
    const message = [payload.message, payload.detail, payload.title].find(
      (m): m is string => typeof m === "string" && !!m.trim(),
    );
    if (message) return message.trim();
  }

  // 403/404 ainda podem vir com corpo vazio.
  if (status === 403) return "Você não tem permissão para esta ação.";

  return fallback;
};

/** `errorCode` do envelope de erro (ex.: "INVALID_OR_EXPIRED_RECOVERY_CODE"). */
export const getApiErrorCode = (error: unknown): string | undefined => {
  const code = body(error)?.errorCode;
  return typeof code === "string" ? code : undefined;
};

export const getApiErrorStatus = (error: unknown) =>
  isAxiosError(error) ? error.response?.status : undefined;
