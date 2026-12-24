import { useQuery } from "@tanstack/react-query";
import { getSupportContact } from "../services/settingsService";
import { queryKeys } from "../queryKeys";

/** Contato de suporte: muda raramente, então fica 1 h em cache. */
export const useSupportContact = () =>
  useQuery({
    queryKey: queryKeys.supportContact(),
    queryFn: getSupportContact,
    staleTime: 1000 * 60 * 60,
  });
