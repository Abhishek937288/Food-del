import { useQuery } from "@tanstack/react-query";
import { getCatalog } from "../lib/api/catalogApi";

const useCatalog = () => {
  const catalogQuery = useQuery({
    queryKey: ["catalog"],
    queryFn: getCatalog,
  });

  return {
    catalog: catalogQuery.data,
    loading: catalogQuery.isLoading,
    error: catalogQuery.isError,
    success: catalogQuery.isSuccess,
    errorMessage: catalogQuery.error?.message || "Oops something went wrong",
    refetch: catalogQuery.refetch,
  };
};

export default useCatalog;
