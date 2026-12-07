import { useMutation, useQueryClient } from "@tanstack/react-query";
import { customerLogin } from "../services/loginService";
import { authStorage } from "../authStorage";

export const useLoginAuth = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: customerLogin,
    onSuccess: async (data) => {
      if (!data.token) {
        throw new Error("Login sem token retornado pelo servidor.");
      }

      queryClient.clear();
      await Promise.all([
        authStorage.setToken(data.token),
        authStorage.setUserId(data.id),
        authStorage.setUsername(data.username ?? ""),
        authStorage.setApproval(
          data.approvalStatus,
          data.approvalStatusDescription,
        ),
      ]);
    },
  });
};
