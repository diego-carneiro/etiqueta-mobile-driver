import { isAxiosError } from "axios";

/** Separador flexível: casa "E-mail already", "EMAIL_ALREADY" etc. */
const _ = "[\\s_-]*";
const rx = (...words: string[]) => new RegExp(words.join(_), "i");

/**
 * Erros conhecidos do backend → texto para o motorista. Cada regra é testada
 * contra o `errorCode` (ex.: "INVALID_CPF_CHECK_DIGITS_DO_NOT_MATCH") e contra
 * as mensagens em inglês: o errorCode é derivado da mensagem e a API não
 * publica um catálogo fechado. A ordem importa: regras específicas primeiro.
 */
const KNOWN_ERRORS: [RegExp, string][] = [
  [rx("invalid", "credentials"), "E-mail ou senha inválidos."],
  [rx("e", "?mail", "or", "password", "is", "incorrect"), "E-mail ou senha inválidos."],
  [rx("user", "not", "found"), "E-mail ou senha inválidos."],
  [rx("e", "?mail", "and", "password", "are", "required"), "Informe e-mail e senha."],
  [rx("e", "?mail", "already", "registered"), "Este e-mail já está cadastrado."],
  [rx("tax", "?id", "already", "registered"), "Este CPF já está cadastrado."],
  [rx("cpf", "must", "have", "exactly", "11", "digits"), "Informe um CPF com 11 dígitos."],
  [rx("invalid", "cpf"), "CPF inválido. Confira os números informados."],
  [rx("invalid", "e", "?mail"), "Informe um e-mail válido."],
  [rx("invalid", "or", "expired", "recovery", "code"), "Código inválido ou expirado. Peça um novo código."],
  [rx("license", "plate", "already"), "Esta placa já está cadastrada."],
  [rx("plate", "already"), "Esta placa já está cadastrada."],
  [rx("invalid", "(license", ")?plate"), "Placa inválida. Use o formato ABC1234 ou ABC1D23."],
  [rx("license", "plate", "(format|must|is", "invalid)"), "Placa inválida. Use o formato ABC1234 ou ABC1D23."],
  [rx("invalid", "fuel"), "Tipo de combustível inválido."],
  [rx("fuel", "?type"), "Tipo de combustível inválido."],
  [rx("invalid", "year"), "Ano do veículo inválido."],
  [/\byear\b/i, "Ano do veículo inválido."],
  [/^ALREADY_EXISTS$/, "Este registro já existe."],
  [/^INVALID_DATA$/, "Dados inválidos. Confira os campos e tente novamente."],
  [/deactivated/i, "Esta conta foi desativada. Fale com o suporte."],
  [rx("cannot", "be", "null", "or", "empty"), "Preencha todos os campos obrigatórios."],
  [rx("field", "is", "required"), "Preencha todos os campos obrigatórios."],
  [/reject/i, "Seu cadastro não foi aprovado. Procure uma loja parceira."],
];

const translate = (...candidates: (string | null | undefined)[]) => {
  for (const candidate of candidates) {
    if (!candidate) continue;
    const hit = KNOWN_ERRORS.find(([pattern]) => pattern.test(candidate));
    if (hit) return hit[1];
  }
  return null;
};

const asStrings = (value: unknown): string[] =>
  (Array.isArray(value) ? value : value && typeof value === "object" ? Object.values(value) : [])
    .flat()
    .filter((msg): msg is string => typeof msg === "string" && !!msg.trim())
    .map((msg) => msg.trim());

/**
 * Extrai uma mensagem legível de um erro do axios.
 *
 * Formatos que o backend usa:
 *  - envelope atual: { message, errorCode?, errors: ["..."] }
 *  - string pura (versões anteriores): "Invalid or expired recovery code."
 *  - ProblemDetails: { title, detail, errors: { Campo: ["msg"] } }
 *  - corpo vazio (falhas de model binding)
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

  // 500 INTERNAL_ERROR: a mensagem em inglês não ajuda o motorista.
  if (status >= 500) {
    return "O servidor está com problemas no momento. Tente novamente em instantes.";
  }

  if (typeof data === "string" && data.trim()) {
    return translate(data) ?? data.trim();
  }

  if (data && typeof data === "object") {
    const messages = asStrings((data as any).errors);
    const message = [(data as any).message, (data as any).detail, (data as any).title].find(
      (m): m is string => typeof m === "string" && !!m.trim(),
    );
    const known = translate((data as any).errorCode, ...messages, message);
    if (known) return known;
    if (messages.length) return messages.join("\n");
    if (message) return message.trim();
  }

  // 403/404 ainda podem vir com corpo vazio.
  if (status === 403) return "Você não tem permissão para esta ação.";

  return fallback;
};

/** `errorCode` do envelope de erro (ex.: "INVALID_OR_EXPIRED_RECOVERY_CODE"). */
export const getApiErrorCode = (error: unknown): string | undefined => {
  const code = isAxiosError(error) ? (error.response?.data as any)?.errorCode : undefined;
  return typeof code === "string" ? code : undefined;
};

export const getApiErrorStatus = (error: unknown) =>
  isAxiosError(error) ? error.response?.status : undefined;
