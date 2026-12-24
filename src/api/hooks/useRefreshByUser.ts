import { useCallback, useState } from "react";

/**
 * Estado do "puxar para atualizar" separado do `isRefetching` da query:
 * o indicador só aparece quando o motorista puxou, e não a cada refetch
 * automático (foco do app, polling).
 */
export function useRefreshByUser(refetch: () => Promise<unknown>) {
  const [isRefetchingByUser, setIsRefetchingByUser] = useState(false);

  const refetchByUser = useCallback(async () => {
    setIsRefetchingByUser(true);
    try {
      await refetch();
    } finally {
      setIsRefetchingByUser(false);
    }
  }, [refetch]);

  return { isRefetchingByUser, refetchByUser };
}
