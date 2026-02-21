import QUERY_KEY from "@/lib/tanstack-query/query-keys";
import { addFileChat, deleteFileChat, downloadFileChat, getFileChat, sendMessageConversation } from "@/services/agent-document";
import { ConversationChatRequest } from "@/types/agent";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export const useSendMessageConversation = (id: string) => {
  const queryClient = useQueryClient();
  const { mutateAsync: sendMessage, isPending } = useMutation({
    mutationFn: (agentInput: ConversationChatRequest) => sendMessageConversation(agentInput, id),
    onSuccess: () => {
      queryClient.removeQueries({
        queryKey: [QUERY_KEY.GET_LIST_FILE_CONVERSATION]
      });
    },
    onError: () => { },
  });

  return {
    sendMessageConversation: sendMessage,
    isPendingConversation: isPending,
  };
};

export const useAddFileConversation = () => {
  const { mutateAsync: addFileMutate, isPending } = useMutation({
    mutationFn: ({id, files}: {id: string,files: File | File[]}) => addFileChat(id, files),
    onSuccess: () => { },
    onError: () => { },
  });

  return {
    addFileMutate,
    isAddFile: isPending,
  };
};
export function useListFileConversation({ conv_id }: { conv_id: string }) {
 const { data, isLoading } = useQuery({
    queryKey: [QUERY_KEY.GET_LIST_FILE_CONVERSATION, conv_id],
    queryFn: async () => {
      const response = await getFileChat(conv_id);
      return response.data;
    },
    staleTime: 0,
    enabled: !!conv_id
  });
  return {
    listFile: data,
    isLoading,
  };
}

export const useDeleteFileConversation = () => {
  const { mutateAsync: deleteFileMutate, isPending } = useMutation({
    mutationFn: ({conv_id, asset_uri}: {conv_id: string, asset_uri: string}) => deleteFileChat(conv_id, asset_uri),
    onSuccess: () => { },
    onError: () => { },
  });

  return {
    deleteFileMutate,
    isDeleteFile: isPending,
  };
};

export const useDownloadFileConversation = () => {
  const { mutateAsync: downloadFileMutate, isPending } = useMutation({
    mutationFn: ({conv_id, asset_uri}: {conv_id: string, asset_uri: string[]}) => downloadFileChat(conv_id, asset_uri),
    onSuccess: () => { },
    onError: () => { },
  });

  return {
    downloadFileMutate,
    isDownloadFile: isPending,
  };
};
