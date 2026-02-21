import { showSuccessToast } from "@/components/custom/toast";
import QUERY_KEY from "@/lib/tanstack-query/query-keys";
import {
  getLlmConfig,
  getLlmConfigAzure,
  testLlmConfig,
  updateLlmConfig,
  updateLlmConfigKnowledgeBase,
} from "@/services/models";
import { TestLlmConfigRequest, UpdateLlmConfigRequest } from "@/types/settings";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export function useGetLlmConfig() {
  const {
    data,
    isFetching: isPendingGetLlmConfig,
    refetch: getLlmConfigQuery,
  } = useQuery({
    queryKey: [QUERY_KEY.GET_LLM_CONFIG],
    queryFn: async () => {
      const response = await getLlmConfig();
      return response.data;
    },
    gcTime: 0,
  });

  return {
    dataLlmConfig: data,
    extraction: data?.extraction,
    schema_discovery: data?.schema_discovery,
    embedding: data?.embedding,
    reranking: data?.rerank,
    dataLlmConfigDefault: {
      openai_api_key: data?.openai_api_key ?? "",
      google_api_key: data?.google_api_key ?? "",
      azure_openai: data?.azure_openai ?? [],
    },
    getLlmConfigQuery,
    isPendingGetLlmConfig,
  };
}

export function useGetLlmConfigAzure() {
  const {
    data,
    isFetching: isPendingGetLlmConfigAzure,
    refetch: getLlmConfigAzureQuery,
  } = useQuery({
    queryKey: [QUERY_KEY.GET_LLM_CONFIG_AZURE],
    queryFn: async () => {
      const response = await getLlmConfigAzure();
      return response.data;
    },
  });

  return {
    dataLlmConfigAzure: data,
    getLlmConfigAzureQuery,
    isPendingGetLlmConfigAzure,
  };
}

export function useUpdateSettingModels() {
  const queryClient = useQueryClient();
  const {
    mutateAsync: updateLlmConfigMutation,
    isPending: isPendingUpdateLlmConfig,
  } = useMutation({
    mutationFn: (data: UpdateLlmConfigRequest) => updateLlmConfig(data),
    onSuccess: ({ message }) => {
      showSuccessToast(message ?? "Update LLM config successfully");
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY.GET_LLM_CONFIG] });
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEY.GET_LLM_CONFIG_AZURE],
      });
    },
  });

  return {
    updateLlmConfigMutation,
    isPendingUpdateLlmConfig,
  };
}

export function useTestSettingModels() {
  const {
    mutateAsync: testLlmConfigMutation,
    isPending: isPendingTestLlmConfig,
  } = useMutation({
    mutationFn: (data: TestLlmConfigRequest) => testLlmConfig(data),
    onSuccess: ({ message }) => {
      showSuccessToast(message ?? "Test LLM config successfully");
    },
  });

  return {
    testLlmConfigMutation,
    isPendingTestLlmConfig,
  };
}


export function useUpdateSettingModelsKnowledgeBase() {
  const queryClient = useQueryClient();
  const {
    mutateAsync: updateLlmConfigKnowledgeBaseMutate,
    isPending: isPendingUpdateLlmConfigKnowledgeBase,
  } = useMutation({
    mutationFn: (data: UpdateLlmConfigRequest) => updateLlmConfigKnowledgeBase(data),
    onSuccess: ({ message }) => {
      showSuccessToast(message ?? "Update LLM config successfully");
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY.GET_LLM_CONFIG] });
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEY.GET_LLM_CONFIG_AZURE],
      });
    },
  });

  return {
    updateLlmConfigKnowledgeBaseMutate,
    isPendingUpdateLlmConfigKnowledgeBase,
  };
}



