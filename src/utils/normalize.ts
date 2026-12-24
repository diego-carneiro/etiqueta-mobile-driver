/** Mantém apenas dígitos (CPF/CNPJ, telefone, CEP). */
export const onlyDigits = (value: string) => value.replace(/\D/g, "");

/** Placa no formato aceito pelo backend: ABC1D23 / ABC1234 (sem hífen/espaço). */
export const normalizePlate = (value: string) =>
  value.replace(/[^a-zA-Z0-9]/g, "").toUpperCase();

/** Placa antiga (ABC1234) ou Mercosul (ABC1D23). */
export const isValidPlate = (plate: string) =>
  /^[A-Z]{3}[0-9][A-Z0-9][0-9]{2}$/.test(normalizePlate(plate));

/** "11987654321" → "(11) 98765-4321"; aceita fixo com 10 dígitos. */
export const formatPhone = (value?: string | null) => {
  const d = onlyDigits(value ?? "").replace(/^55(?=\d{10,11}$)/, "").slice(0, 11);
  if (d.length <= 2) return d;
  const middle = d.length === 11 ? 5 : 4;
  return `(${d.slice(0, 2)}) ${d.slice(2, 2 + middle)}${d.length > 2 + middle ? "-" + d.slice(2 + middle) : ""}`;
};

/** "01310100" → "01310-100". */
export const formatCep = (value?: string | null) => {
  const d = onlyDigits(value ?? "").slice(0, 8);
  return d.length > 5 ? `${d.slice(0, 5)}-${d.slice(5)}` : d;
};
