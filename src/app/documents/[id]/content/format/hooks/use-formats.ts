import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { AxiosError } from "axios";
import QUERY_KEY from "@/lib/tanstack-query/query-keys";
import { showSuccessToast } from "@/components/custom/toast";
import {
  getDocumentFormatsById,
  createDocumentFormat,
  saveTrainConfigureDFById,
  getListDocumentFormat,
  createDtDiscoverMapping,
  deleteDtFormatById,
  trainConfigureDTFormat,
  validateNameDocumentFormat,
  getListDFAll,
} from "@/services/document-format";
import {
  CreateDocumentFormatRequest,
  UpdateDocumentFormatRequest,
  ListDocumentFormatData,
  DocumentFormatDetailResponse,
  DtDiscoverMappingRequest,
  ListDFAllResponse,
} from "@/types/document-format";
import { META_DATA } from "@/constants";
import { ApiResponse } from "@/lib/axios";
import React, { useState } from "react";
import { useDebounce } from "@/utils/debounce";

// Hook for getting document format detail by ID
export function useDocumentFormats(id: string | undefined) {
  const { data, isLoading, isError, error, refetch } = useQuery<
    ApiResponse<DocumentFormatDetailResponse>,
    AxiosError
  >({
    queryKey: [QUERY_KEY.GET_DOCUMENT_FORMAT_BY_ID, id],
    queryFn: async () => {
      return await getDocumentFormatsById(id!);
    },
    enabled: !!id, // Only run the query if we have an ID
  });

  return {
    dfDetail: data?.data,
    isLoading,
    isError,
    error,
    refetch,
  };
}

// Hook for creating document format
export function useCreateDocumentFormat() {
  const queryClient = useQueryClient();

  const { mutateAsync: createDTFormatMutate, isPending, error, reset, data, isError } = useMutation({
    mutationFn: (request: CreateDocumentFormatRequest) =>
      createDocumentFormat(request),
    onSuccess: ({ message }) => {
      queryClient.clear();
      showSuccessToast(message || "Document format created successfully");
    },
    // onError: ({ message }) => {
    //   showErrorToast(message || "Failed to create document format");
    // },
  });

  return {
    createDTFormatMutate,
    isPending,
    isError,
    error,
    reset,
    documentFormatId: data?.data?.df_id || "",
  };
}

// Hook for getting list of document formats
export function useFormatList(id: string) {
  const [searchParams, setSearchParams] = useState<string>("");
  const debouncedSearchParams = useDebounce(searchParams, 500);
  const [pagination, setPagination] = useState<{
    pageIndex: number;
    pageSize: number;
  }>({
    pageIndex: META_DATA.DEFAULT_PAGE - 1,
    pageSize: META_DATA.DEFAULT_PAGE_SIZE,
  });
  const { data, isLoading } = useQuery<ListDocumentFormatData, AxiosError>({
    queryKey: [
      QUERY_KEY.GET_LIST_FORMAT,
      id,
      pagination.pageIndex + 1,
      pagination.pageSize,
      debouncedSearchParams,
    ],
    queryFn: async () => {
      const response = await getListDocumentFormat(
        id,
        pagination.pageIndex + 1,
        pagination.pageSize,
        debouncedSearchParams
      );
      return response.data;
    },
    enabled: !!id,
  });

  return {
    data,
    isLoading,
    setSearchParams,
    searchParams,
    isDebouncing: searchParams !== debouncedSearchParams,
    pagination,
    setPagination,
  };
}

export function useListDFAll(id: string, token: string) {
  const { data, isFetching } = useQuery<ListDFAllResponse[], AxiosError>({
    queryKey: [QUERY_KEY.GET_LIST_DF_ALL, id],
    queryFn: async () => {
      const response = await getListDFAll(id, token);
      return response.data;
    },
    enabled: !!id,
  });
  return {
    data,
    isFetching,
  };
}

export function useDtDiscoverMapping() {
  const queryClient = useQueryClient();
  const {
    mutateAsync: createDtMappingMutate,
    error,
    isPending,
    reset,
  } = useMutation({
    mutationFn: (request: DtDiscoverMappingRequest) =>
      createDtDiscoverMapping(request),
    onSuccess: ({ message }) => {
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEY.GET_DOCUMENT_FORMAT_BY_ID],
      });
      showSuccessToast(message ?? "Success!");
    },
    // onError: ({ message }) => {
    //   showErrorToast(message || "Failed to create document");
    // },
  });

  return {
    createDtMappingMutate,
    error,
    isPending,
    reset,
  };
}

// Hook for deleting document format by ID
export function useDeleteDtFormatById() {
  const queryClient = useQueryClient();

  const { mutateAsync: deleteDtFormatByIdMutate, isPending } = useMutation({
    mutationFn: (data: string[]) => deleteDtFormatById(data),
    onSuccess: ({ message }) => {
      showSuccessToast(message ?? "Delete document format successfully");
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEY.GET_LIST_FORMAT],
      });
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEY.GET_LIST_DASHBOARD],
        refetchType: "none",
      });
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEY.GET_LIST_TRAINING],
        refetchType: "none",
      });
    },
    // onError: ({ message }) => {
    //   showErrorToast(message || "Failed to delete document format");
    // },
  });

  return {
    deleteDtFormatByIdMutate,
    isPending,
  };
}

// Hook for Configure Training Document Format
export function useTrainConfigureDTFormat() {
  const queryClient = useQueryClient();

  const {
    mutateAsync: trainConfigureDTFormatMutate,
    isPending: isLoadingTraining,
  } = useMutation({
    mutationFn: ({
      id,
      request,
    }: {
      id: string;
      request: UpdateDocumentFormatRequest;
    }) => trainConfigureDTFormat(id, request),
    onSuccess: ({ message }) => {
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEY.GET_LIST_FORMAT],
        refetchType: "none",
      });
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEY.GET_LIST_TRAINING],
      });
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEY.GET_LIST_DASHBOARD],
      });
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEY.GET_DOCUMENT_FORMAT_BY_ID],
      });
      showSuccessToast(
        message ?? "Training started in background successfully"
      );
    },
    // onError: ({ message }) => {
    //   showErrorToast(message || "Failed to update training document format");
    // },
  });

  const {
    mutateAsync: saveTrainConfigureDFByIdMutate,
    isPending: isPendingSaveTrainConfigureDFById,
  } = useMutation({
    mutationFn: ({
      id,
      request,
    }: {
      id: string;
      request: UpdateDocumentFormatRequest;
    }) => saveTrainConfigureDFById(id, request),
    onSuccess: ({ message }) => {
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEY.GET_LIST_FORMAT],
      });
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEY.GET_DOCUMENT_FORMAT_BY_ID],
      });
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEY.GET_LIST_TRAINING],
      });
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEY.GET_LIST_DASHBOARD],
      });
      showSuccessToast(message ?? "Document format updated successfully");
    },
    // onError: ({ message }) => {
    //   showErrorToast(message || "Failed to update document format");
    // },
  });

  return {
    trainConfigureDTFormatMutate,
    saveTrainConfigureDFByIdMutate,
    isLoadingTraining,
    isPendingSaveTrainConfigureDFById,
  };
}
export function useNameValidationFormat(name: string, id: string) {
  const [error, setError] = useState<string | null>(null);
  const [isValidating, setIsValidating] = useState(false);

  // Debounce the raw name (not trimmed) to catch all changes
  const debouncedName = useDebounce(name, 800);
  const isDebouncing = name !== debouncedName;

  const { mutateAsync: validateNameDocumentFormatMutate } = useMutation({
    mutationFn: () => validateNameDocumentFormat(name, id),
    onSuccess: () => {},
    onError: () => {},
  });

  React.useEffect(() => {
    const validate = async () => {
      const trimmedName = debouncedName.trim();

      // Only validate if debounced name exists and user has stopped typing
      if (!trimmedName || isDebouncing) {
        setIsValidating(false);
        setError(null);
        return;
      }

      setIsValidating(true);
      try {
        await validateNameDocumentFormatMutate();
        setError(null);
      } catch (err) {
        // Extract message from API response
        const message =
          (err as { response?: { data?: { message?: string } } })?.response
            ?.data?.message || "Document type name already exists";
        setError(message);
      } finally {
        setIsValidating(false);
      }
    };

    validate();
  }, [debouncedName, isDebouncing, validateNameDocumentFormatMutate]);

  // Reset function to clear validation error
  const resetValidation = () => {
    setError(null);
  };

  return {
    error,
    isValidating,
    isDebouncing,
    resetValidation,
  };
}
