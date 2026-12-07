/**
 * Extrai uma mensagem legível de um erro do axios.
 *
 * O backend (ASP.NET) responde erros em formatos diferentes:
 *  - string pura (ex.: "Invalid or expired recovery code.")
 *  - { message: "..." }
 *  - ProblemDetails: { title, detail, errors: { Campo: ["msg"] } }
 */
export const getApiErrorMessage = (error: any, fallback: string): string => {
  const data = error?.response?.data;

  if (!error?.response) {
    if (error?.code === "ECONNABORTED") {
      return "O servidor demorou para responder. Tente novamente.";
    }
    return "Sem conexão com o servidor. Verifique sua internet.";
  }

  if (typeof data === "string" && data.trim()) {
    return data.trim();
  }

  if (data && typeof data === "object") {
    if (data.errors && typeof data.errors === "object") {
      const messages = Object.values(data.errors)
        .flat()
        .filter((msg): msg is string => typeof msg === "string" && !!msg.trim());
      if (messages.length) {
        return messages.join("\n");
      }
    }

    const message = data.message ?? data.detail ?? data.title;
    if (typeof message === "string" && message.trim()) {
      return message.trim();
    }
  }

  return fallback;
};
