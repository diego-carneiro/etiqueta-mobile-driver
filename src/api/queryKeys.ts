/**
 * Fábrica de query keys. Todas as chaves do app saem daqui, para que
 * invalidações e leituras do cache usem sempre a mesma chave.
 */
export const queryKeys = {
  customer: {
    all: ["customer"] as const,
    me: () => [...queryKeys.customer.all, "me"] as const,
  },
  supportContact: () => ["systemSettings", "supportContact"] as const,
};
