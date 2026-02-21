import {
  useMutation,
  useQueryClient,
  useInfiniteQuery,
  useQuery,
} from "@tanstack/react-query";
import QUERY_KEY from "@/lib/tanstack-query/query-keys";
import {
  getDocumentTypes,
  deleteDocumentTypeById,
  createDtDiscoverAnnotate,
  validateNameDocumentType,
  createDocumentType,
  importDocumentType,
  exportDocumentType,
} from "@/services/document-type";
import {
  CreateDocumentRequest,
  DocumentTypeApiItem,
} from "@/types/document-type";
import { showErrorToast, showSuccessToast } from "@/components/custom/toast";
import { DtDiscoverAnnotateRequest } from "@/types/document-annotation";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { useDebounce } from "@/utils/debounce";
import React from "react";

export function useDocumentTypes() {
  const pageSizeScrolls = 20;

  const [searchParams, setSearchParams] = useState<string>("");
  // Debounce search params với delay 500ms
  const debouncedSearchParams = useDebounce(searchParams, 500);

  const { data, fetchNextPage, hasNextPage, isFetchingNextPage, isLoading } =
    useInfiniteQuery({
      queryKey: [QUERY_KEY.GET_DOCUMENT_TYPES, debouncedSearchParams],
      initialPageParam: 1,
      queryFn: async ({ pageParam }) => {
        const response = await getDocumentTypes(
          pageParam,
          pageSizeScrolls,
          debouncedSearchParams || undefined
        );
        return response.data;
      },
      getNextPageParam: (lastPage) => {
        const { page, total_pages } = lastPage.metadata;
        return page < total_pages ? page + 1 : undefined;
      },
    });

  // Flatten all pages into a single array - return raw API data
  const flatData: DocumentTypeApiItem[] = useMemo(() => {
    if (!data?.pages) return [];

    const result = data.pages.flatMap((page) => {
      if (!page?.items) {
        return [];
      }
      return (page.items as unknown as DocumentTypeApiItem[]) || [];
    });
    return result;
  }, [data]);

  return {
    data: flatData,
    isFetching: isLoading,
    fetchNextPage,
    hasNextPage: !!hasNextPage,
    isFetchingNextPage,
    setSearchParams,
    searchParams,
    debouncedSearchParams,
  };
}
export function useExportDocumentType(
  id: string,
  filename: string,
  enabled = false
) {
  const { isLoading: isLoadingFile } = useQuery({
    queryKey: [QUERY_KEY.EXPORT_DOCUMENT_TYPE, id, filename],
    queryFn: async () => {
      if (!id || !filename) return null;
      return await exportDocumentType(id, filename);
    },
    enabled,
  });

  return {
    isLoadingFile,
  };
}
export function useCreateDocumentType() {
  const queryClient = useQueryClient();
  const abortControllerRef = React.useRef<AbortController | null>(null);

  const {
    mutateAsync: createDocumentTypeMutate,
    reset,
    isPending,
  } = useMutation({
    mutationFn: (request: CreateDocumentRequest) => {
      // Create new AbortController for this specific request
      abortControllerRef.current = new AbortController();
      // Call service with AbortSignal for real network cancellation
      return createDocumentType(request, abortControllerRef.current.signal);
    },
    onSuccess: ({ message }) => {
      // Clear abort controller on success
      abortControllerRef.current = null;

      showSuccessToast(message ?? "Document created successfully");
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEY.GET_DOCUMENT_TYPES],
      });
    },
    onError: ({ message }) => {
      // Clear abort controller on error
      abortControllerRef.current = null;
      showErrorToast(
        message === "canceled" ? "Request was cancelled by user" : message
      );
    },
  });

  const cancelMutation = () => {
    // 1. Real network cancellation - abort the HTTP request
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }

    // 2. TanStack Query cancellation - reset mutation state and clear callbacks
    reset();
  };

  // Cleanup on unmount
  React.useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  return {
    createDocumentTypeMutate,
    isPending,
    cancelMutation,
  };
}
export function useImportDocumentType() {
  const queryClient = useQueryClient();
  const abortControllerRef = React.useRef<AbortController | null>(null);
  const router = useRouter();
  const {
    mutateAsync: importDocumentTypeMutate,
    reset,
    isPending,
  } = useMutation({
    mutationFn: (request: CreateDocumentRequest) => {
      // Create new AbortController for this specific request
      abortControllerRef.current = new AbortController();
      // Call service with AbortSignal for real network cancellation
      return importDocumentType(request, abortControllerRef.current.signal);
    },
    onSuccess: ({ message, data }) => {
      // Clear abort controller on success
      abortControllerRef.current = null;
      showSuccessToast(message ?? "Import document type successfully.");
      setTimeout(() => {
        router.push(`/documents/${data.dt_id}/content`);
      }, 0);
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEY.GET_DOCUMENT_TYPES],
      });
    },
    onError: ({ message }) => {
      // Clear abort controller on error
      abortControllerRef.current = null;
      showErrorToast(
        message === "canceled" ? "Request was cancelled by user" : message
      );
    },
  });

  const cancelMutation = () => {
    // 1. Real network cancellation - abort the HTTP request
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }

    // 2. TanStack Query cancellation - reset mutation state and clear callbacks
    reset();
  };

  // Cleanup on unmount
  React.useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  return {
    importDocumentTypeMutate,
    isPending,
    cancelMutation,
  };
}

export function useDeleteDtById() {
  const queryClient = useQueryClient();
  const { mutate: deleteDtByIdMutate, isPending } = useMutation({
    mutationFn: (id: string) => deleteDocumentTypeById(id),
    onSuccess: ({ message }) => {
      showSuccessToast(message ?? "Document deleted successfully");
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEY.GET_DOCUMENT_TYPES],
      });
    },
  });

  return {
    deleteDtByIdMutate,
    isPending: isPending,
  };
}

export function useDtAnnotate(id: string) {
  const router = useRouter();
  const { mutateAsync: createDtDAMutate, isPending } = useMutation({
    mutationFn: (request: DtDiscoverAnnotateRequest) =>
      createDtDiscoverAnnotate(request),
    onSuccess: ({ message }) => {
      showSuccessToast(message ?? "Success!");
      router.push(`/documents/${id}/content`);
    },
  });

  return {
    createDtDAMutate,
    isPending,
  };
}

export function useNameValidation(name: string) {
  const [error, setError] = useState<string | null>(null);

  // Debounce the raw name (not trimmed) to catch all changes
  const debouncedName = useDebounce(name, 800);
  const isDebouncing = name !== debouncedName;

  const { mutateAsync: validateNameDocumentTypeMutate, isPending } =
    useMutation({
      mutationFn: (name: string) => validateNameDocumentType(name),
      onSuccess: () => {
        setError(null);
      },
      onError: ({ message }) => {
        setError(message);
      },
    });

  React.useEffect(() => {
    const validate = () => {
      const trimmedName = debouncedName.trim();
      // Only validate if debounced name exists and user has stopped typing
      if (!trimmedName || isDebouncing) {
        setError(null);
        return;
      }
      validateNameDocumentTypeMutate(trimmedName);
    };

    validate();
  }, [debouncedName, isDebouncing, validateNameDocumentTypeMutate]);

  // Reset function to clear validation error
  const resetValidation = () => {
    setError(null);
  };

  return {
    error,
    isDebouncing,
    isPending,
    resetValidation,
  };
}
