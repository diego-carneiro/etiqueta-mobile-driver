/**
 * MODO MOCK (branch `mock-test`).
 *
 * Quando ativo, nenhuma requisição sai do aparelho: o axios usa o adapter de
 * `src/mock/adapter.ts`, que responde todas as rotas com dados locais. Serve
 * para navegar offline por todas as telas e validar o visual num APK.
 *
 * Pode ser desligado no build com EXPO_PUBLIC_MOCK_MODE=false.
 */
export const MOCK_MODE = process.env.EXPO_PUBLIC_MOCK_MODE !== "false";

/** Latência simulada (ms) para que os estados de carregamento apareçam. */
export const MOCK_LATENCY_MS = 450;

/**
 * Credenciais pré-preenchidas no login. Qualquer e-mail/senha é aceito; o
 * e-mail escolhe o cenário (ver `resolveScenario` em src/mock/data.ts).
 */
export const MOCK_LOGIN = {
  email: "motorista@mock.com",
  password: "12345678",
};

/** Dados válidos pré-preenchidos no cadastro (os mesmos do canvas). */
export const MOCK_REGISTER = {
  account: {
    email: "motorista@email.com",
    password: "12345678",
    confirmPassword: "12345678",
  },
  personal: {
    name: "Marcos da Silva",
    phoneNumber: "(11) 98765-4321",
    customerTaxId: "123.456.789-09",
    postalCode: "01310-100",
    street: "Avenida Paulista",
    number: "1000",
    additionalInfo: "",
    neighborhood: "Bela Vista",
    city: "São Paulo",
    state: "SP",
  },
  vehicle: {
    licensePlate: "RVB2E03",
    brand: "Fiat",
    model: "Argo",
    year: "2022",
  },
};
