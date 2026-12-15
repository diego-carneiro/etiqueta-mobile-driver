import { isAxiosError } from "axios";

/**
 * Mensagens conhecidas do backend (em inglês) → texto para o motorista.
 * A comparação é por trecho, sem diferenciar maiúsculas.
 */
const KNOWN_MESSAGES: [RegExp, string][] = [
  [/user not found/i, "E-mail ou senha inválidos."],
  [/invalid (e-?mail|password|credentials)/i, "E-mail ou senha inválidos."],
  [/e-?mail already registered/i, "Este e-mail já está cadastrado."],
  [/tax ?id already registered/i, "Este CPF já está cadastrado."],
  [/cpf must have exactly 11 digits/i, "Informe um CPF com 11 dígitos."],
  [/invalid or expired recovery code/i, "Código inválido ou expirado. Peça um novo código."],
  [/deactivated/i, "Esta conta foi desativada. Fale com o suporte."],
  [/reject/i, "Seu cadastro não foi aprovado. Procure uma loja parceira."],
];

const translate = (message: string) =>
  KNOWN_MESSAGES.find(([pattern]) => pattern.test(message))?.[1] ?? message;

/**
 * Extrai uma mensagem legível de um erro do axios.
 *
 * O backend (ASP.NET) responde erros em formatos diferentes:
 *  - string pura (ex.: "Invalid or expired recovery code.") — o mais comum
 *  - corpo vazio (falhas de model binding)
 *  - ProblemDetails: { title, detail, errors: { Campo: ["msg"] } }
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

  if (typeof data === "string" && data.trim()) {
    return translate(data.trim());
  }

  if (data && typeof data === "object") {
    if (data.errors && typeof data.errors === "object") {
      const messages = Object.values(data.errors as Record<string, unknown>)
        .flat()
        .filter((msg): msg is string => typeof msg === "string" && !!msg.trim());
      if (messages.length) {
        return messages.map(translate).join("\n");
      }
    }

    const message = data.message ?? data.detail ?? data.title;
    if (typeof message === "string" && message.trim()) {
      return translate(message.trim());
    }
  }

  if (status >= 500) {
    return "O servidor está com problemas no momento. Tente novamente em instantes.";
  }

  return fallback;
};

export const getApiErrorStatus = (error: unknown) =>
  isAxiosError(error) ? error.response?.status : undefined;
