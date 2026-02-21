import { showErrorToast, showSuccessToast } from "@/components/custom/toast";
import { META_DATA } from "@/constants";
import QUERY_KEY from "@/lib/tanstack-query/query-keys";
import {
  addDocumentChunk,
  deleteDocumentChunk,
  deleteDocumentKbId,
  getListChunkDocument,
  getListKbDocument,
  previewChunkId,
  queryExpandingContext,
  updateDocumentChunk,
  UpdateDocumentKbId,
  updateKbSettings
} from "@/services/knowledge";
import {
  ApiResponseListKb,
  ChunkDocumentResponse,
  ExpandingContextResponse,
  KbDocumentResponse,
  KbSettingRequest,
  RetrievalMode,
  UpdateDocumentRequest
} from "@/types/knowledge";
import { useDebounce } from "@/utils/debounce";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AxiosError } from "axios";
import { useEffect, useRef, useState } from "react";

export function useKbDocumentList(id: string) {
  const [searchParams, setSearchParams] = useState<string>("");
  const debouncedSearchParams = useDebounce(searchParams, 500);
  const [pagination, setPagination] = useState<{
    pageIndex: number;
    pageSize: number;
  }>({
    pageIndex: META_DATA.DEFAULT_PAGE - 1,
    pageSize: META_DATA.DEFAULT_PAGE_SIZE,
  });
  const { data, isLoading } = useQuery<
    ApiResponseListKb<KbDocumentResponse[]>,
    AxiosError
  >({
    queryKey: [
      QUERY_KEY.GET_LIST_KB_DOCUMENT,
      id,
      pagination.pageIndex + 1,
      pagination.pageSize,
      debouncedSearchParams,
    ],
    queryFn: async () => {
      const response = await getListKbDocument(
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

export function useUpdateKbSetting() {
  const queryClient = useQueryClient();
  const {
    mutateAsync: saveSettingByIdMutate,
    isPending: isSaveSettingById,
  } = useMutation({
    mutationFn: ({
      id,
      request,
    }: {
      id: string;
      request: KbSettingRequest;
    }) => updateKbSettings(id, request),
    onSuccess: ({ message }) => {
      showSuccessToast(message ?? "Knowledge base updated successfully");
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY.GET_KB_DETAILS], refetchType: "active" });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY.GET_KNOWLEDGE_DASHBOARD], refetchType: "active" });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY.GET_KB_LIST_TAGS], refetchType: "active" });
    },
  });

  return {
    saveSettingByIdMutate,
    isSaveSettingById
  };
}

export function useDeleteDocumentKbId() {
  const queryClient = useQueryClient();

  const { mutateAsync: deleteDocumentKbMutate, isPending } = useMutation({
    mutationFn: ({ kb_id, doc_id }: { kb_id: string; doc_id: string }) => deleteDocumentKbId(kb_id, doc_id),
    onSuccess: ({ message }) => {
      showSuccessToast(message ?? "Delete Document Knowledge base successfully");
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEY.GET_LIST_KB_DOCUMENT],
      });
    },
  });

  return {
    deleteDocumentKbMutate,
    isPending,
  };
}

export function useUpdateDocumentKb() {
  const queryClient = useQueryClient();
  const {
    mutateAsync: saveDocumentByIdMutate,
    isPending: isSaveDocumentById,
  } = useMutation({
    mutationFn: ({
      id,
      doc_id,
      request,
    }: {
      id: string;
      doc_id: string;
      request: UpdateDocumentRequest;
    }) => UpdateDocumentKbId(id, doc_id, request),
    onSuccess: ({ message }) => {
      showSuccessToast(message ?? "Knowledge base document updated successfully.");
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEY.GET_LIST_KB_DOCUMENT],
      });
    },
  });

  return {
    saveDocumentByIdMutate,
    isSaveDocumentById
  };
}
export function usePreviewChunkId() {
  // const queryClient = useQueryClient();
  const abortControllerRef = useRef<AbortController | null>(null);
  const {
    mutateAsync: previewChunkIdMutate,
    reset,
    isPending: isLoadingChunkId,
  } = useMutation({
    mutationFn: (
      { id, doc_id, chunk_length, chunk_overlap, chunking_mode }:
        { id: string, doc_id: string, chunk_length: number, chunk_overlap: number, chunking_mode: string }) => {
      abortControllerRef.current = new AbortController();
      return previewChunkId(id, doc_id, chunk_length, chunk_overlap, chunking_mode, abortControllerRef.current.signal);
    },
    onSuccess: () => {
      // Clear abort controller on success
      abortControllerRef.current = null;
    },
    onError: ({ message }) => {
      abortControllerRef.current = null;
      showErrorToast(
        message === "canceled" ? "Request was cancelled by user" : message
      );
    },
  });

  const cancelMutation = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    reset();
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  return {
    previewChunkIdMutate,
    isLoadingChunkId,
    cancelMutationId: cancelMutation,
  };
}

export function useChunkDocumentList(id: string, doc_id: string) {
  const [searchParams, setSearchParams] = useState<string>("");
  const debouncedSearchParams = useDebounce(searchParams, 500);
  const [pagination, setPagination] = useState<{
    pageIndex: number;
    pageSize: number;
  }>({
    pageIndex: META_DATA.DEFAULT_PAGE - 1,
    pageSize: META_DATA.DEFAULT_PAGE_SIZE,
  });
  useEffect(() => { setPagination((prev) => ({ ...prev, pageIndex: META_DATA.DEFAULT_PAGE - 1 })); }, [debouncedSearchParams]);
  const { data, isLoading } = useQuery<
    ApiResponseListKb<ChunkDocumentResponse[]>,
    AxiosError
  >({
    queryKey: [
      QUERY_KEY.GET_LIST_DOCUMENT_CHUNK,
      id,
      doc_id,
      pagination.pageIndex + 1,
      pagination.pageSize,
      debouncedSearchParams,
    ],
    queryFn: async () => {
      const response = await getListChunkDocument(
        id,
        doc_id,
        pagination.pageIndex + 1,
        pagination.pageSize,
        debouncedSearchParams
      );
      return response.data;
    },
    enabled: !!id && !!doc_id,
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

export function useAddDocumentChunk() {
  const queryClient = useQueryClient();
  const {
    mutateAsync: saveChunkMutate,
    isPending: isSaveChunk,
  } = useMutation({
    mutationFn: ({
      kb_id,
      doc_id,
      content,
    }: {
      kb_id: string;
      doc_id: string;
      content: string;
    }) => addDocumentChunk(kb_id, doc_id, content),
    onSuccess: ({ message }) => {
      showSuccessToast(message ?? "Chunk added successfully.");
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEY.GET_LIST_DOCUMENT_CHUNK],
      });
    },
  });

  return {
    saveChunkMutate,
    isSaveChunk
  };
}

export function useUpdateDocumentChunk() {
  const queryClient = useQueryClient();
  const {
    mutateAsync: updateChunkMutate,
    isPending: isUpdateChunk,
  } = useMutation({
    mutationFn: ({
      kb_id,
      doc_id,
      chunk_id,
      content,
    }: {
      kb_id: string;
      doc_id: string;
      chunk_id: string;
      content: string;
    }) => updateDocumentChunk(kb_id, doc_id, chunk_id, content),
    onSuccess: ({ message }) => {
      showSuccessToast(message ?? "Chunk updated successfully.");
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEY.GET_LIST_DOCUMENT_CHUNK],
      });
    },
  });

  return {
    updateChunkMutate,
    isUpdateChunk
  };
}

export function useDeleteChunks() {
  const queryClient = useQueryClient();

  const { mutateAsync: deleteChunksMutate, isPending: isDeleteChunks } = useMutation({
    mutationFn: ({ kb_id, doc_id, chunk_ids }: { kb_id: string; doc_id: string, chunk_ids: string[] }) => deleteDocumentChunk(kb_id, doc_id, chunk_ids),
    onSuccess: ({ message }) => {
      showSuccessToast(message ?? "Delete Chunks successfully");
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEY.GET_LIST_DOCUMENT_CHUNK],
      });
    },
  });

  return {
    deleteChunksMutate,
    isDeleteChunks,
  };
}

export function useQueryExpandingContext() {
  const [content, setContent] = useState<ExpandingContextResponse>()
  const {
    mutateAsync: queryExpandingMutate,
    isPending: isQueryExpanding,
  } = useMutation({
    mutationFn: ({
      kb_id,
      query,
      content,
    }: {
      kb_id: string;
      query: string;
      content: RetrievalMode | undefined;
    }) => queryExpandingContext(kb_id, query, content),
    onSuccess: ({ data }) => {
      setContent(data)
    },
    onError: () => {
      setContent(undefined)
    }
  });

  return {
    queryExpandingMutate,
    isQueryExpanding,
    contentExpanding: content
  };
}