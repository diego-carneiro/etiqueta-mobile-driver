import { onlyDigits } from "./normalize";

/**
 * CPF do motorista. No backend o campo se chama `taxId` (CustomerCreateDTO):
 * somente CPF, 11 dígitos; CNPJ é rejeitado.
 */

/** Máscara progressiva enquanto digita: "12345678909" → "123.456.789-09". */
export const formatCpf = (value: string) => {
  const d = onlyDigits(value).slice(0, 11);
  return d
    .replace(/^(\d{3})(\d)/, "$1.$2")
    .replace(/^(\d{3})\.(\d{3})(\d)/, "$1.$2.$3")
    .replace(/\.(\d{3})(\d{1,2})$/, ".$1-$2");
};

/**
 * Valida os dígitos verificadores. O backend só confere se há 11 dígitos
 * (aceita "111.111.111-11"), então a validação real fica no app: um CPF
 * digitado errado faria a conta nascer com um CPF que não é do motorista.
 */
export const isValidCpf = (value: string) => {
  const d = onlyDigits(value);
  if (d.length !== 11 || /^(\d)\1{10}$/.test(d)) return false;
  const check = (length: number) => {
    let sum = 0;
    for (let i = 0; i < length; i++) sum += Number(d[i]) * (length + 1 - i);
    const rest = (sum * 10) % 11;
    return rest === 10 ? 0 : rest;
  };
  return check(9) === Number(d[9]) && check(10) === Number(d[10]);
};
