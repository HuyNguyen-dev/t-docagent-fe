import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import QUERY_KEY from "@/lib/tanstack-query/query-keys";
import { addFileKnowledge, createEmptyKb, createKnowledge, CreateTagKb, deleteKnowledgeId, deleteTagId, getKbDetail, getKbDetailDocument, getKbTagsDropdown, getKnowledgeBase, getListKnowledge, previewChunk, updateTagId } from "@/services/knowledge";
import { AddFileKbRequest, CreateKnowledgeRequest, KnowledgeBaseItem, ListKbTag, PreviewChunkParams, TagUpdateRequest } from "@/types/knowledge";
import React, { useMemo, useState } from "react";
import { showErrorToast, showSuccessToast } from "@/components/custom/toast";
import { useDebounce } from "@/utils/debounce";

export function useListKnowledge(
  initialAgentType: string,
  pageSize: number,
  tag: string[],
  options?: { enabled?: boolean }
) {
  const [searchParams, setSearchParams] = useState<string>("");
  const debouncedSearchParams = useDebounce(searchParams, 500);
  const { data, fetchNextPage, hasNextPage, isFetchingNextPage, isLoading } =
    useInfiniteQuery({
      queryKey: [QUERY_KEY.GET_KNOWLEDGE_DASHBOARD, pageSize, debouncedSearchParams, initialAgentType, tag],
      enabled: !!pageSize && (options?.enabled ?? true),
      initialPageParam: 1,
      queryFn: async ({ pageParam }) => {
        const response = await getListKnowledge(
          pageParam,
          pageSize,
          debouncedSearchParams || undefined,
          tag
        );
        return response.data;
      },
      getNextPageParam: (lastPage) => {
        const { page, total_pages } = lastPage.metadata as { page: number; total_pages: number };
        return page < total_pages ? page + 1 : undefined;
      },
    });
  const flatData: KnowledgeBaseItem[] = useMemo(() => {
    if (!data?.pages) return [];

    const result = data.pages.flatMap((page) => {
      if (!page?.items) {
        return [];
      }
      return (page.items as unknown as KnowledgeBaseItem[]) || [];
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
export function useGetKbTags(
  pageSize: number,
  active_only: boolean,
  options?: { enabled?: boolean }
) {
  const [searchTag, setSearchTag] = useState<string>("");
  const debouncedSearchTag = useDebounce(searchTag, 500);
  const { data, fetchNextPage, hasNextPage, isFetchingNextPage, isLoading } =
    useInfiniteQuery({
      queryKey: [QUERY_KEY.GET_KB_LIST_TAGS, pageSize, debouncedSearchTag, active_only],
      enabled: !!pageSize && (options?.enabled ?? true),
      initialPageParam: 1,
      queryFn: async ({ pageParam }) => {
        const response = await getKbTagsDropdown(
          debouncedSearchTag || "",
          active_only,
          pageParam,
          pageSize,
        );
        return response.data;
      },
      getNextPageParam: (lastPage) => {
        const { page, total_pages } = lastPage.metadata as { page: number; total_pages: number };
        return page < total_pages ? page + 1 : undefined;
      },
    });
  const flatData: ListKbTag[] = useMemo(() => {
    if (!data?.pages) return [];

    const result = data.pages.flatMap((page) => {
      if (!page?.items) {
        return [];
      }
      return (page.items as unknown as ListKbTag[]) || [];
    });
    return result;
  }, [data]);
  return {
    dataListTag: flatData,
    fetchNextPageTag: fetchNextPage,
    hasNextPageTag: hasNextPage,
    isFetchingNextPageTag: isFetchingNextPage,
    isLoadingTag: isLoading,
    setSearchTag,
    searchTag,
    debouncedSearchTag
  };
}
export function useGetKnowledgeBase() {
  const { data, isLoading } = useQuery({
    queryKey: [QUERY_KEY.KNOWLEDGE_BASE],
    queryFn: async () => {
      const response = await getKnowledgeBase();
      return response.data;
    },
  });
  return {
    data,
    isLoading,
  };
}
export function useCreateKnowledge() {
  // const queryClient = useQueryClient();
  const abortControllerRef = React.useRef<AbortController | null>(null);
  const queryClient = useQueryClient()
  const {
    mutateAsync: createKbMutate,
    reset,
    isPending,
  } = useMutation({
    mutationFn: (request: CreateKnowledgeRequest) => {
      abortControllerRef.current = new AbortController();
      return createKnowledge(request, abortControllerRef.current.signal);
    },
    onSuccess: ({ message }) => {
      // Clear abort controller on success
      abortControllerRef.current = null;

      showSuccessToast(message ?? "Knowledge created successfully");
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEY.GET_LIST_KB_DOCUMENT],
      });
    }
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
    createKbMutate,
    isPending,
    cancelMutation,
  };
}

export function usePreviewChunk() {
  // const queryClient = useQueryClient();
  const abortControllerRef = React.useRef<AbortController | null>(null);
  const {
    mutateAsync: previewChunkMutate,
    reset,
    isPending: isLoadingChunk,
  } = useMutation({
    mutationFn: ({ file, chunk_length, chunk_overlap, chunking_mode }: PreviewChunkParams) => {
      abortControllerRef.current = new AbortController();
      return previewChunk(file, chunk_length, chunk_overlap, chunking_mode, abortControllerRef.current.signal);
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
  React.useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  return {
    previewChunkMutate,
    isLoadingChunk,
    cancelMutation,
  };
}

export function useCreateKbEmpty() {
  const {
    mutateAsync: createKbEmptyMutate,
    isPending,
    isSuccess,
  } = useMutation({
    mutationFn: ({ kb_name, description }: { kb_name: string, description: string }) => createEmptyKb(kb_name, description),
    onSuccess: ({ message }) => {
      showSuccessToast(message ?? "Empty KB is created successfully");
    }
  });

  return { createKbEmptyMutate, isPending, isSuccess };
}
export function useDeleteKbId() {
  const queryClient = useQueryClient();

  const { mutateAsync: deleteKbIdMutate, isPending } = useMutation({
    mutationFn: (id: string) => deleteKnowledgeId(id),
    onSuccess: ({ message }) => {
      showSuccessToast(message ?? "Delete Knowledge base successfully");
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEY.GET_KNOWLEDGE_DASHBOARD],
      });
    },
  });

  return {
    deleteKbIdMutate,
    isPending,
  };
}
export function useGetKbDetail(id?: string) {
  const { data, isLoading } = useQuery({
    queryKey: [QUERY_KEY.GET_KB_DETAILS, id],
    queryFn: async () => {
      if (!id) return null;
      const response = await getKbDetail(id);
      return response.data;
    },
    enabled: !!id,
  });
  return {
    data,
    isLoading,
  };
}

export function useKbDocumentDetail(id: string, doc_id: string) {
  const { data, isLoading } = useQuery({
    queryKey: [QUERY_KEY.GET_KB_DOCUMENT_DETAILS, id, doc_id],
    queryFn: async () => {
      const response = await getKbDetailDocument(id, doc_id);
      return response.data;
    },
    staleTime: 0,
    enabled: !!id || !!doc_id,
  });
  return {
    data,
    isLoading,
  };
}

export function useAddFileKnowledge() {
  const queryClient = useQueryClient();
  const abortControllerRef = React.useRef<AbortController | null>(null);

  const {
    mutateAsync: addFileMutate,
    reset,
    isPending,
  } = useMutation({
    mutationFn: (request: AddFileKbRequest) => {
      abortControllerRef.current = new AbortController();
      return addFileKnowledge(
        request.kb_id,
        request.parser_type,
        request.config,
        request.file,
        abortControllerRef.current.signal);
    },
    onSuccess: ({ message }) => {
      // Clear abort controller on success
      abortControllerRef.current = null;
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEY.GET_LIST_KB_DOCUMENT],
      });
      showSuccessToast(message ?? "Knowledge Add file successfully");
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
    addFileMutate,
    isPending,
    cancelMutation,
  };
}

export function useCreateTagKnowledge() {
  const queryClient = useQueryClient();
  const {
    mutateAsync: createTagMutate,
    isPending,
  } = useMutation({
    mutationFn: (name: string) => {
      return CreateTagKb(name);
    },
    onSuccess: ({ message }) => {
      showSuccessToast(message ?? "Tag created successfully");
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEY.GET_KB_LIST_TAGS],
      });
    },
  });

  return {
    createTagMutate,
    isPending,
  };
}
export function useDeleteTagId() {
  const queryClient = useQueryClient();

  const { mutateAsync: deleteTagMutate, isPending } = useMutation({
    mutationFn: ({ id }: { id: string }) => deleteTagId(id),
    onSuccess: ({ message }) => {
      showSuccessToast(message ?? "Delete Tag base successfully");
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEY.GET_KB_LIST_TAGS],
      });
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEY.GET_KNOWLEDGE_DASHBOARD],
      });
    },
  });

  return {
    deleteTagMutate,
    isLoadingDelete: isPending,
  };
}
export function useUpdateTagId() {
  const queryClient = useQueryClient();

  const { mutateAsync: updateTagMutate, isPending } = useMutation({
    mutationFn: ({ id, res }: { id: string, res: TagUpdateRequest }) => updateTagId(id, res),
    onSuccess: ({ message }) => {
      showSuccessToast(message ?? "Update Tag base successfully");
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEY.GET_KB_LIST_TAGS],
      });
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEY.GET_KNOWLEDGE_DASHBOARD],
      });
    },
  });

  return {
    updateTagMutate,
    isLoadingUpdate: isPending,
  };
}