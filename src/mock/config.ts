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
  password: "123456",
};

/** Dados válidos pré-preenchidos no cadastro, para avançar as etapas direto. */
export const MOCK_REGISTER = {
  account: {
    email: "novo.motorista@mock.com",
    password: "123456",
    confirmPassword: "123456",
  },
  personal: {
    name: "Novo Motorista Mock",
    phoneNumber: "11988887777",
    customerTaxId: "12345678909",
    postalCode: "01310100",
    street: "Avenida Paulista",
    number: "1000",
    additionalInfo: "Conjunto 12",
    neighborhood: "Bela Vista",
    city: "São Paulo",
    state: "SP",
  },
  vehicle: {
    licensePlate: "MCK1A23",
    brand: "Chevrolet",
    model: "Onix",
    year: "2022",
  },
};
