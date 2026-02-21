import QUERY_KEY from "@/lib/tanstack-query/query-keys";
import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { deleteConversationById, getAgentActionConnect, getConversationHistory, sendMessageStreamAgent, updateNameConversation } from "@/services/agent-document";
import { createAgentConversation, getAgentConversation } from "@/services/document-work-item";
import { ConversationChatRequest, ConversationHistoryRequest, CreateConversationRequest, UseActionListParams, UserCollaboration } from "@/types/agent";
import { META_DATA } from "@/constants";
import { showSuccessToast } from "@/components/custom/toast";
import { useMemo, useEffect, useRef, useState } from "react";
import { HistoricalMessage } from "@/types/agent";

export const useSendMessage = (id: string) => {
  const { mutateAsync: sendMessage, isPending } = useMutation({
    mutationFn: (agentInput: ConversationChatRequest) => sendMessageStreamAgent(agentInput, id),
    onSuccess: () => {},
    onError: () => { },
  });

  return {
    sendMessage,
    isPending,
  };
};

export const useConversationHistory = ({
  limit = META_DATA.DEFAULT_LIMIT_SIZE,
  conv_id,
  enabledData,
}: ConversationHistoryRequest) => {
  const queryClient = useQueryClient();

  const prevConvIdRef = useRef<string | null>(null);
  const [dwiId, setDwiId] = useState<string>('')
  const [userCollaboration, setUserCollaboration] = useState<UserCollaboration>({
    hitl: false,
    reason: ''
  })

  useEffect(() => {
    if (conv_id && conv_id !== prevConvIdRef.current) {
      queryClient.removeQueries({
        queryKey: [QUERY_KEY.GET_CONVERSATION_HISTORY, prevConvIdRef.current]
      });
      prevConvIdRef.current = conv_id;
    }
  }, [conv_id, queryClient]);

  const {
    data: rawData,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    refetch,
    isLoading,
    isError,
  } = useInfiniteQuery({
    queryKey: [QUERY_KEY.GET_CONVERSATION_HISTORY, conv_id],
    queryFn: async ({ pageParam = 1 }) => {
      const res = await getConversationHistory({
        limit,
        offset: pageParam === 1 ? 0 : (pageParam - 1) * limit,
        id: conv_id,
      });
      return res;
    },
    getNextPageParam: (lastPage, pages) => {
      const loaded = pages.flatMap(p => p.data.historical_messages).length;
      const total = lastPage.data.total ?? 0;
      const nextPage = loaded < total ? pages.length + 1 : undefined;

      return nextPage;
    },
    enabled: !!conv_id && enabledData,
    initialPageParam: 1,
  });
  useEffect(() => {
    if (!rawData?.pages?.length) return;
    const latestPage = [...rawData.pages].reverse()[0];

    if (latestPage?.data?.metadata?.user_collaboration) {
      setUserCollaboration(latestPage.data.metadata.user_collaboration);
    }

    if (latestPage?.data?.metadata?.dwi_id) {
      setDwiId(latestPage.data.metadata.dwi_id);
    }
  }, [rawData]);
  const flatData: HistoricalMessage[] = useMemo(() => {
    if (!rawData?.pages) return [];

    const result = [...rawData.pages]
      .reverse()
      .flatMap((page) => {
        const messages = page?.data?.historical_messages || [];
        return [...messages];
      });

    return result;
  }, [rawData]);
  const resetConversationHistory = () => {
    queryClient.removeQueries({
      queryKey: [QUERY_KEY.GET_CONVERSATION_HISTORY, conv_id]
    });
  };

  return {
    data: flatData,
    id: dwiId,
    userCollaboration,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    refetch,
    setUserCollaboration,
    isLoadingHistory: isLoading,
    isError,
    resetConversationHistory,
  };
};
export const useAgentConversation = ({
  page = META_DATA.DEFAULT_PAGE,
  pageSize = META_DATA.DEFAULT_VIEW_MORE_SIZE,
  q,
  agent_id,
  agent_type
}: UseActionListParams) => {
  const {
    data: rawData,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
    refetch,
    isLoading,
    isError: isErrorTagValue,
  } = useInfiniteQuery({
    queryKey: [QUERY_KEY.GET_AGENT_CONVERSATION, q, agent_id],
    queryFn: ({ pageParam = page }) =>
      getAgentConversation({ agent_id, page: pageParam, pageSize, q, agent_type }),
    enabled: !!agent_id && !!agent_type,
    initialPageParam: page,
    getNextPageParam: (lastPage) => {
      const currentPage = lastPage?.data?.metadata?.page;
      const totalPages = lastPage?.data?.metadata?.total_pages;
      return currentPage < totalPages ? currentPage + 1 : undefined;
    },
    staleTime: 0
  });
  const data = rawData?.pages.flatMap((page) => page.data.items) || [];
  const totalItems = rawData?.pages?.[0]?.data?.metadata?.total_items || 0;

  return {
    data,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
    refetch,
    isLoadingConversation: isLoading,
    isErrorTagValue,
    totalItems,
  };
};

export function useCreateConversation({ agent_id }: { agent_id: string }) {
  const queryClient = useQueryClient();
  const {
    mutateAsync: createConversationMutate,
    isPending,
    isSuccess,
  } = useMutation({
    mutationFn: (request: CreateConversationRequest) => createAgentConversation(request),
    onSuccess: ({ message }) => {
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEY.GET_AGENT_CONVERSATION, '', agent_id],
      });
      showSuccessToast(message ?? "New conversation created successfully");
    },
  });

  return { createConversationMutate, isPending, isSuccess };
}
export function useDeleteConversationById(agent_id: string) {
  const queryClient = useQueryClient();
  const { mutateAsync: deleteConversationMutate, isPending } = useMutation({
    mutationFn: (conv_id: string) => deleteConversationById(conv_id),

    onSuccess: ({ message }) => {
      showSuccessToast(message ?? "Conversation deleted successfully");
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEY.GET_AGENT_CONVERSATION, '', agent_id],
      });
    },
    // onError: ({ message }) => {
    //   showErrorToast(message ?? "Failed to delete conversation");
    // },
  });

  return {
    deleteConversationMutate,
    isDeleteConversation: isPending,
  };
}

export function useUpdateName(agent_id: string) {
  const queryClient = useQueryClient();
  const {
    mutate: editNameMutate,
    isPending,
    isSuccess
  } = useMutation({
    mutationFn: ({
      id,
      name,
    }: {
      id: string;
      name: string;
    }) => updateNameConversation(id, name),
    onSuccess: ({ message }) => {
      showSuccessToast(message ?? "Conversation name update successfully");
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEY.GET_AGENT_CONVERSATION, '', agent_id],
      });
    },
  });

  return { editNameMutate, isUpdateName: isPending, isSuccess };
}

export function useAgentActionConnect(id?: string, enabled = false, onSuccess?: () => void) {
  const { data, isLoading, isFetching, isSuccess, refetch } = useQuery({
    queryKey: [QUERY_KEY.GET_AGENT_REFRESH_ACTION_CONNECT, id],
    queryFn: async () => {
      const response = await getAgentActionConnect(id!);
      return response.data;
    },
    enabled: !!id && enabled,
  });
  useEffect(() => {
    if (enabled && id) {
      refetch();
    }
  }, [enabled, id, refetch]);
  useEffect(() => {
    if (isSuccess && !isFetching) {
      showSuccessToast("Refreshed Actions Agent Successfully.");
      onSuccess?.();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isSuccess, isFetching]);

  return {
    dataAction: data,
    isLoadingActionById: isLoading,
    isFetchingActionById: isFetching,
  };
}