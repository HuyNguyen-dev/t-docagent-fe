import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AxiosError } from "axios";
import QUERY_KEY from "@/lib/tanstack-query/query-keys";
import { UseFormatListParams } from "@/types/document-format";
import { META_DATA } from "@/constants";
import {
  getListContentTraining,
  updateDtTrainingState,
} from "@/services/document-type";
import {
  ListDocumentTrainingData,
  UpdateDtTrainingStateRequest,
} from "@/types/document-training";
import {
  downloadWorkItem,
  getDocumentWorkItem,
} from "@/services/document-work-item";
import { showSuccessToast } from "@/components/custom/toast";
import { ListDocumentWorkItem } from "@/types/document-type";
import { useState } from "react";
import { useDebounce } from "@/utils/debounce";

// Hook for getting list of document training
export function useTrainingList({ id }: UseFormatListParams) {
  const [stateFilters, setStateFilters] = useState<string[]>([]);
  const [timeFilters, setTimeFilters] = useState<string>("");
  const [searchParams, setSearchParams] = useState<string>("");
  const debouncedSearchParams = useDebounce(searchParams, 500);
  const [pagination, setPagination] = useState<{
    pageIndex: number;
    pageSize: number;
  }>({
    pageIndex: META_DATA.DEFAULT_PAGE - 1,
    pageSize: META_DATA.DEFAULT_PAGE_SIZE,
  });
  const { data, isLoading } = useQuery<ListDocumentTrainingData, AxiosError>({
    queryKey: [
      QUERY_KEY.GET_LIST_TRAINING,
      id,
      debouncedSearchParams,
      pagination.pageIndex + 1,
      pagination.pageSize,
      stateFilters,
      timeFilters,
    ],
    queryFn: async () => {
      const response = await getListContentTraining(
        id,
        debouncedSearchParams ?? "",
        pagination.pageIndex + 1,
        pagination.pageSize,
        stateFilters,
        timeFilters
      );
      return response.data;
    },
    enabled: !!id,
    staleTime: 0,
  });

  return {
    data,
    isLoading,
    setStateFilters,
    setTimeFilters,
    setSearchParams,
    searchParams,
    isDebouncing: searchParams !== debouncedSearchParams,
    pagination,
    setPagination,
  };
}

export function useDocumentWorkItem(id?: string, shouldFetch?: boolean) {
  const { data, isLoading } = useQuery<
    ListDocumentWorkItem,
    AxiosError
  >({
    queryKey: [QUERY_KEY.GET_WORK_ITEM_BY_ID, id],
    queryFn: async () => {
      const response = await getDocumentWorkItem(id!);
      return response.data;
    },
    enabled: !!id && shouldFetch,
    staleTime: 0,
  });

  return {
    data,
    isLoadingWIById: isLoading,
  };
}

export function useDownloadFileWI() {
  const { mutate: downloadFile, isPending } = useMutation({
    mutationFn: ({ type, dwi_ids }: { type: string; dwi_ids: string[] }) =>
      downloadWorkItem(type, dwi_ids)
  });

  return {
    downloadFile,
    isLoadingFile: isPending,
  };
}

export function useUpdateDtTrainingState() {
  const queryClient = useQueryClient();
  const { mutate: updateDtTrainingStateMutate } = useMutation({
    mutationFn: (data: UpdateDtTrainingStateRequest) =>
      updateDtTrainingState(data),
    onSuccess: ({ message }) => {
      showSuccessToast(
        message ?? "Document format state updated successfully."
      );
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEY.GET_LIST_TRAINING],
      });
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEY.GET_LIST_FORMAT],
        refetchType: "none",
      });
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEY.GET_LIST_DASHBOARD],
        refetchType: "none",
      });
    },
  });

  return {
    updateDtTrainingStateMutate,
  };
}
