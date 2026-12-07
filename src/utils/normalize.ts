/** Mantém apenas dígitos (CPF/CNPJ, telefone, CEP). */
export const onlyDigits = (value: string) => value.replace(/\D/g, "");

/** Placa no formato aceito pelo backend: ABC1D23 / ABC1234 (sem hífen/espaço). */
export const normalizePlate = (value: string) =>
  value.replace(/[^a-zA-Z0-9]/g, "").toUpperCase();

/** Placa antiga (ABC1234) ou Mercosul (ABC1D23). */
export const isValidPlate = (plate: string) =>
  /^[A-Z]{3}[0-9][A-Z0-9][0-9]{2}$/.test(normalizePlate(plate));
