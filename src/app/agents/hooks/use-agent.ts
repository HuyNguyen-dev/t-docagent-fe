import QUERY_KEY from "@/lib/tanstack-query/query-keys";
import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { AxiosError } from "axios";
import {
  createNewAgent,
  deleteAgentById,
  exportAgentDocument,
  getAgentById,
  getAllAgentTemplate,
  getAPIDocumentTypeAgent,
  getListAction,
  getListAgentByType,
  getListAgentManagement,
  getListAzureModel,
  getListKbDataset,
  getListLanguageModel,
  importAgent,
  setAgentTemplate,
  updateAgent,
} from "@/services/agent-document";
import {
  AgentTypeApiItem,
  AgentWorkItem,
  CreateAgentImportRequest,
  CreateAgentRequest,
  KbDatasetResponse,
  UseActionListParams,
} from "@/types/agent";
import { LABEL_AGENT, META_DATA, PAGE_SIZE_VIEW_MORE } from "@/constants";
import { useMemo, useState } from "react";
import { showSuccessToast } from "@/components/custom/toast";
import { useDebounce } from "@/utils/debounce";
import { UseListAgentConversation } from "@/types/agent";
import { ApiResponse } from "@/lib/axios";
import { useRouter } from "next/navigation";
import { AgentTemplateResponse } from "@/types/agent-document";
import { ApiResponseList } from "@/types/document-type";

function invalidateAgentQueriesByType(
  queryClient: ReturnType<typeof useQueryClient>
) {
  queryClient.invalidateQueries({
    queryKey: [QUERY_KEY.GET_AGENT_MANAGEMENT_ITEMS],
  });
  queryClient.invalidateQueries({ queryKey: [QUERY_KEY.GET_AGENT_MANAGEMENT] });
  queryClient.invalidateQueries({
    queryKey: [QUERY_KEY.GET_AGENT_MANAGEMENT_SIDEBAR],
  });
}
const useDocumentTypeAgent = () => {
  const {
    data: dataDocumentType,
    isFetching: isFetchingDocumentType,
    isLoading: isLoadingDocumentType,
    error,
  } = useQuery<AgentWorkItem[], AxiosError>({
    queryKey: [QUERY_KEY.GET_LIST_DASHBOARD],
    queryFn: async () => {
      const response = await getAPIDocumentTypeAgent();
      return response.data;
    },
  });

  return {
    dataDocumentType,
    isFetchingDocumentType,
    isLoadingDocumentType,
    error,
  };
};

export default useDocumentTypeAgent;

export const useDocumentTypeAgentToken = (token: string) => {
  const { data: dataDTAll, isFetching: isFetchingDTAll } = useQuery<
    AgentWorkItem[],
    AxiosError
  >({
    queryKey: [QUERY_KEY.GET_DT_ALL, token],
    queryFn: async () => {
      const response = await getAPIDocumentTypeAgent(token);
      return response.data;
    },
    enabled: !!token,
  });

  return {
    dataDTAll,
    isFetchingDTAll,
  };
};

export const useListLanguageModel = (
  llm_provider: string,
  llm_object?: string | undefined
) => {
  llm_object = llm_object ?? undefined;
  const {
    data: dataListModel,
    isFetching: isFetchingListModel,
    isLoading: isLoadingListModel,
  } = useQuery<string[], AxiosError>({
    queryKey: [QUERY_KEY.GET_LIST_MODEL_LANGUAGE, llm_provider, llm_object],
    queryFn: async () => {
      const response = await getListLanguageModel(llm_provider, llm_object);
      return response.data;
    },
    enabled: !!llm_provider,
  });

  return {
    dataListModel,
    isFetchingListModel,
    isLoadingListModel,
  };
};
export function useListAzureModel() {
  const { data, isFetching, isLoading, error } = useQuery<string[], AxiosError>(
    {
      queryKey: [QUERY_KEY.GET_LIST_MODEL_AZURE],
      queryFn: async () => {
        const response = await getListAzureModel();
        return response.data;
      },
    }
  );

  return {
    dataListAzure: data,
    isFetchingAzureModel: isFetching,
    isLoadingAzureModel: isLoading,
    error,
  };
}

export function useCreateAgent(type: string) {
  const queryClient = useQueryClient();
  const router = useRouter();
  const {
    mutateAsync: createDtMutate,
    isPending,
    isSuccess,
  } = useMutation({
    mutationFn: (request: CreateAgentRequest) => createNewAgent(request),
    onSuccess: async ({ data, message }) => {
      const url = `/${
        type === LABEL_AGENT.TYPE_WORKER
          ? "worker-agents"
          : "conversational-agents"
      }/${data}`;
      await router.push(url);
      showSuccessToast(message ?? "Agent created successfully");
      invalidateAgentQueriesByType(queryClient);
    },
  });

  return { createDtMutate, isPending, isSuccess };
}

export const useDashboardAction = ({
  page = META_DATA.DEFAULT_PAGE,
  pageSize = PAGE_SIZE_VIEW_MORE,
  filter_no_tools = false,
}: UseActionListParams) => {
  const [searchParams, setSearchParams] = useState<string>("");
  const debouncedSearchParams = useDebounce(searchParams, 500);
  const {
    data: rawData,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
    refetch,
    isLoading,
    isError,
    isRefetching,
  } = useInfiniteQuery({
    queryKey: [
      QUERY_KEY.GET_LIST_ACTION_VIEW_MORE,
      debouncedSearchParams,
      filter_no_tools,
    ],
    queryFn: ({ pageParam = page }) =>
      getListAction({
        page: pageParam,
        pageSize,
        q: debouncedSearchParams || undefined,
        filter_no_tools,
      }),
    initialPageParam: page,
    getNextPageParam: (lastPage) => {
      const currentPage = lastPage?.data?.metadata?.page;
      const totalPages = lastPage?.data?.metadata?.total_pages;
      return currentPage < totalPages ? currentPage + 1 : undefined;
    },
  });
  const data = useMemo(() => {
    if (!rawData?.pages?.length) return null;

    const allItems = rawData.pages.flatMap((page) => page.data.items);
    const firstPage = rawData.pages[0];

    return {
      ...firstPage,
      data: {
        ...firstPage.data,
        items: allItems,
      },
    };
  }, [rawData]);

  return {
    data,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
    refetch,
    isError,
    isLoading,
    setSearchParams,
    searchParams,
    debouncedSearchParams,
    isRefetching,
  };
};

export function useListAgentManagement(
  initialAgentType: string,
  pageSize: number,
  key: string,
  options?: { enabled?: boolean }
) {
  const [searchParams, setSearchParams] = useState<string>("");
  const debouncedSearchParams = useDebounce(searchParams, 500);
  const { data, fetchNextPage, hasNextPage, isFetchingNextPage, isLoading } =
    useInfiniteQuery({
      queryKey: [
        key,
        pageSize,
        debouncedSearchParams,
        initialAgentType,
      ],
      enabled: !!pageSize && (options?.enabled ?? true),
      initialPageParam: 1,
      queryFn: async ({ pageParam }) => {
        const response = await getListAgentManagement(
          pageParam,
          pageSize,
          debouncedSearchParams || undefined,
          initialAgentType || undefined
        );
        return response.data;
      },
      getNextPageParam: (lastPage) => {
        const { page, total_pages } = lastPage.metadata;
        return page < total_pages ? page + 1 : undefined;
      },
    });

  const flatData: AgentTypeApiItem[] = useMemo(() => {
    if (!data?.pages) return [];

    const result = data.pages.flatMap((page) => {
      if (!page?.items) {
        return [];
      }
      return (page.items as unknown as AgentTypeApiItem[]) || [];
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

export function useAgentById(id?: string) {
  const { data, isLoading, isFetching } = useQuery({
    queryKey: [QUERY_KEY.GET_AGENT_DETAIL, id],
    queryFn: async () => {
      const response = await getAgentById(id!);
      return response.data;
    },
    enabled: !!id,
  });
  return {
    data,
    isLoadingAgentById: isLoading,
    isFetchingAgentById: isFetching,
  };
}

export function useUpdateAgent() {
  const queryClient = useQueryClient();
  const {
    mutateAsync: editDtMutate,
    isPending,
    isSuccess,
  } = useMutation({
    mutationFn: ({
      id,
      request,
    }: {
      id: string;
      request: CreateAgentRequest;
    }) => updateAgent(id, request),
    onSuccess: (response) => {
      showSuccessToast(response.message ?? "Agent update successfully");
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEY.GET_AGENT_DETAIL, response.data],
      });
      invalidateAgentQueriesByType(queryClient);
    },
  });

  return { editDtMutate, isPending, isSuccess };
}

export function useListAgentType({
  page = META_DATA.DEFAULT_PAGE,
  pageSize = META_DATA.DEFAULT_PAGE_SIZE,
  agent_type,
}: UseActionListParams) {
  const [agentType, setAgentType] = useState<string>("");

  const { data, isLoading } = useQuery<
    ApiResponse<UseListAgentConversation>,
    AxiosError
  >({
    queryKey: [QUERY_KEY.GET_LIST_AGENT_TYPE, page, pageSize, agent_type],
    queryFn: async () => {
      const response = await getListAgentByType({
        page,
        pageSize,
        agent_type,
      });
      return response;
    },
  });

  return {
    data,
    isLoading,
    setAgentType,
    agentType,
  };
}
export function useDeleteAgentById() {
  const queryClient = useQueryClient();
  const { mutate: deleteAgentByIdMutate, isPending } = useMutation({
    mutationFn: (id: string) => deleteAgentById(id),
    onSuccess: ({ message }) => {
      showSuccessToast(message ?? "Agent deleted successfully");
      invalidateAgentQueriesByType(queryClient);
    },
  });

  return {
    deleteAgentByIdMutate,
    isPending,
  };
}
export function useExportAgent(id: string, filename: string, enabled = false) {
  const { isLoading: isLoadingFile } = useQuery({
    queryKey: [QUERY_KEY.EXPORT_AGENT_TYPE, id, filename],
    queryFn: async () => {
      if (!id || !filename) return null;
      return await exportAgentDocument(id, filename);
    },
    enabled,
  });

  return {
    isLoadingFile,
  };
}

export function useImportAgent() {
  const queryClient = useQueryClient();
  const router = useRouter();
  const {
    mutateAsync: importAgentMutate,
    reset,
    isPending,
  } = useMutation({
    mutationFn: (formData: CreateAgentImportRequest) => {
      return importAgent(formData);
    },
    onSuccess: ({ message, data }) => {
      showSuccessToast(message ?? "Import Agent successfully.");
      const url = `/${
        data.agent_type === LABEL_AGENT.WORKER
          ? "worker-agents"
          : "conversational-agents"
      }/${data.agent_id}`;
      setTimeout(() => {
        router.push(url);
      }, 0);
      invalidateAgentQueriesByType(queryClient);
    },
  });

  return { importAgentMutate, isPending, cancelMutation: reset };
}

export const useKbTypeAgent = () => {
  const { data: dataKbType, isLoading: isLoadingKbType } =
    useQuery<KbDatasetResponse>({
      queryKey: [QUERY_KEY.GET_LIST_KNOWLEDGE_DATASET],
      queryFn: async () => {
        const response = await getListKbDataset();
        return response.data;
      },
    });

  return {
    dataKbType,
    isLoadingKbType,
  };
};

export function useListAgentTemplate(search: string) {
  const { data: agentTemplateList, isLoading: isLoadingAgentTemplateList } =
    useQuery<ApiResponseList<AgentTemplateResponse[]>>({
      queryKey: [QUERY_KEY.GET_LIST_AGENT_TEMPLATE, search],
      queryFn: async () => {
        const response = await getAllAgentTemplate(search);
        return response.data;
      },
    });

  return {
    agentTemplateList,
    isLoadingAgentTemplateList,
  };
}

export function useSetAgentTemplate() {
  const queryClient = useQueryClient();
  const { mutate: setAgentTemplateMutate, isPending: isPendingSetTemplate } =
    useMutation({
      mutationFn: ({ id, is_template }: { id: string; is_template: boolean }) =>
        setAgentTemplate(id, is_template),
      onSuccess: ({ message }) => {
        queryClient.invalidateQueries({
          queryKey: [QUERY_KEY.GET_AGENT_MANAGEMENT_ITEMS],
        });
        queryClient.invalidateQueries({
          queryKey: [QUERY_KEY.GET_AGENT_MANAGEMENT],
        });
        queryClient.invalidateQueries({
          queryKey: [QUERY_KEY.GET_LIST_AGENT_TEMPLATE],
        });
        showSuccessToast(message ?? "Agent template set successfully");
      },
    });

  return {
    setAgentTemplateMutate,
    isPendingSetTemplate,
  };
}
