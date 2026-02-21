import QUERY_KEY from "@/lib/tanstack-query/query-keys";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  deleteDocumentTypeDashboard,
  getDTContentDashboard,
} from "@/services/document-type";
import { AxiosError } from "axios";
import {
  DashboardTable,
  ListDocumentDashboardData,
} from "@/types/document-type";
import { UseFormatListParams } from "@/types/document-format";
import { META_DATA } from "@/constants";
import { useMemo, useState } from "react";
import { useDebounce } from "@/utils/debounce";
import { showSuccessToast } from "@/components/custom/toast";

const useDashboardList = ({ id }: UseFormatListParams) => {
  const [stateFilters, setStateFilters] = useState<string[]>([]);
  const [timeFilters, setTimeFilters] = useState("");
  const [searchParams, setSearchParams] = useState<string>("");
  const debouncedSearchParams = useDebounce(searchParams, 500);
  const [pagination, setPagination] = useState<{
    pageIndex: number;
    pageSize: number;
  }>({
    pageIndex: META_DATA.DEFAULT_PAGE - 1,
    pageSize: META_DATA.DEFAULT_PAGE_SIZE,
  });
  const { data, isFetching, isLoading, error, isSuccess } = useQuery<
    ListDocumentDashboardData<DashboardTable>,
    AxiosError
  >({
    queryKey: [
      QUERY_KEY.GET_LIST_DASHBOARD,
      id,
      pagination.pageIndex + 1,
      pagination.pageSize,
      debouncedSearchParams,
      stateFilters,
      timeFilters,
    ],
    queryFn: async () => {
      const response = await getDTContentDashboard(
        id,
        pagination.pageIndex + 1,
        pagination.pageSize,
        debouncedSearchParams,
        stateFilters,
        timeFilters
      );
      return response.data;
    },
    enabled: !!id,
    // staleTime: 0,
  });
  // Memoize the returned data to prevent creating new references on every render
  const memoizedData = useMemo(() => data?.items || [], [data?.items]);
  const memoizedMetadata = useMemo(() => data?.metadata, [data?.metadata]);
  const memoizedColumnNames = useMemo(
    () => data?.column_names,
    [data?.column_names]
  );

  return {
    data: memoizedData,
    nameTitle: data?.dt_name || "",
    metadata: memoizedMetadata,
    column_names: memoizedColumnNames,
    setStateFilters,
    setTimeFilters,
    isSuccess,
    isLoading,
    isFetching,
    error,
    setSearchParams,
    searchParams,
    isDebouncing: searchParams !== debouncedSearchParams,
    pagination,
    setPagination,
  };
};

export default useDashboardList;

export function useDeleteDTDashboard() {
  const queryClient = useQueryClient();

  const {
    mutateAsync: deleteDTDashboardMutate,
    isPending,
    isSuccess,
  } = useMutation({
    mutationFn: (data: string[]) => deleteDocumentTypeDashboard(data),
    onSuccess: ({ message }) => {
      showSuccessToast(message ?? "Delete document dashboard successfully");
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEY.GET_LIST_DASHBOARD],
      });
    },
    // onError: ({ message }) => {
    //   showErrorToast(message || "Failed to delete document dashboard");
    // },
  });

  return {
    deleteDTDashboardMutate,
    isPending,
    isSuccess,
  };
}
