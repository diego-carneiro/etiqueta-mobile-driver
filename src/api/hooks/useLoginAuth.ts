import { useMutation, useQueryClient } from "@tanstack/react-query";
import { customerLogin } from "../services/loginService";
import { authStorage } from "../authStorage";

export const useLoginAuth = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: customerLogin,
    onSuccess: async (data) => {
      queryClient.clear();
      await Promise.all([
        authStorage.setToken(data.token),
        authStorage.setUserId(data.id),
        authStorage.setUsername(data.username),
        authStorage.setApprovalStatusDescription(data.approvalStatusDescription),
      ]);
    },
  });
};
