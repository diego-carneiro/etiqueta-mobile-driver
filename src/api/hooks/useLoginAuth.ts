import { useMutation, useQueryClient } from "@tanstack/react-query";
import { customerLogin, type CustomerLoginParams } from "../services/loginService";
import { authStorage } from "../authStorage";

/**
 * Login + persistência da sessão. Tudo acontece dentro de `mutationFn`, então
 * quem chama `mutateAsync` só recebe sucesso com a sessão já salva.
 */
export const useLoginAuth = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: CustomerLoginParams) => {
      const data = await customerLogin(params);
      if (!data.token) {
        throw new Error("Login sem token retornado pelo servidor.");
      }
      // Dados de outra conta não podem vazar para esta sessão.
      queryClient.clear();
      await authStorage.saveSession({
        token: data.token,
        id: data.id,
        username: data.username,
        sessionTimeout: data.sessionTimeout,
        approvalStatus: data.approvalStatus,
        approvalStatusDescription: data.approvalStatusDescription,
      });
      return data;
    },
  });
};
