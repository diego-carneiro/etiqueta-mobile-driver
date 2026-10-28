import { useMutation } from "@tanstack/react-query";
import { registerCustomer } from "../services/registerService";

export const useRegisterAuth = () =>
  useMutation({
    mutationFn: registerCustomer,
  });
