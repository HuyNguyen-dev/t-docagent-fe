import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useCallback } from "react";
import { showSuccessToast } from "@/components/custom/toast";
import {
  createActionMCPServer,
  deleteActionMCPServer,
  getActionMCPServerById,
  getActionMCPServerList,
  importActionMCPServer,
  refreshActionMCPServer,
  updateActionMCPServerStdio,
  updateActionMCPServerStreamableHttp,
} from "@/services/actions";
import {
  ActionServiceListResponse,
  MCPServerConfigRequest,
} from "@/types/actions";
import QUERY_KEY from "@/lib/tanstack-query/query-keys";
import { useDebounce } from "@/utils/debounce";
import { useActionStore } from "@/lib/store/actions";

export function useGetActionMCPServerList() {
  // Use Zustand store for search state and caching
  const {
    items,
    searchParams,
    page,
    pageSize,
    setItems,
    setSearchParams: setStoreSearchParams,
    setPage,
    setPageSize,
  } = useActionStore();

  const debouncedSearchParams = useDebounce(searchParams, 500);

  const { data, isLoading } = useQuery({
    queryKey: [
      QUERY_KEY.GET_ACTION_MCP_SERVER_LIST,
      debouncedSearchParams,
      page,
      pageSize,
    ],
    queryFn: async () => {
      const response = await getActionMCPServerList(
        page,
        pageSize,
        debouncedSearchParams
      );
      const newItems = response.data?.items as ActionServiceListResponse[];
      setItems(newItems || []);
      return response.data;
    },
  });

  // Enhanced setSearchParams that properly handles clearing
  const setSearchParams = useCallback((search: string) => {
    const previousSearch = searchParams;
    setStoreSearchParams(search);
    
    // If clearing search (from something to empty), clear zustand items to let React Query handle the data
    if (previousSearch && !search.trim()) {
      setItems([]); // Clear zustand cache to rely on React Query cache for empty search
    }
  }, [setStoreSearchParams, searchParams, setItems]);

  return {
    data: (items && items.length > 0) ? items : (data?.items as ActionServiceListResponse[]) || [],
    isLoading,
    setSearchParams,
    setPage,
    setPageSize,
    isDebouncing: searchParams !== debouncedSearchParams,
    searchParams,
  };
}

export function useGetActionMCPServerById(id?: string) {
  const { data, isLoading } = useQuery({
    queryKey: [QUERY_KEY.GET_ACTION_MCP_SERVER_BY_ID, id],
    queryFn: async () => {
      const response = await getActionMCPServerById(id!);
      return response.data;
    },
    enabled: !!id,
  });
  return {
    data,
    isLoading,
  };
}

export function useImportActionMCPServer() {
  const queryClient = useQueryClient();
  const { addItem } = useActionStore();

  const { mutateAsync: importActionMCPServerMutate, isPending } = useMutation({
    mutationFn: ({
      data,
      file,
    }: {
      data: MCPServerConfigRequest;
      file: File;
    }) => importActionMCPServer(data, file),
    onSuccess: ({ message, data }) => {
      if (data?.id) {
        const newItem: ActionServiceListResponse = {
          id: data.id,
          name: data.name,
          description: data.description,
          version: data.version,
          status: data.status,
          total_tools: data.total_tools,
          tools: data.tools,
          transport: data.transport,
        };
        addItem(newItem);
      }
      showSuccessToast(message ?? "Action package imported successfully.");
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEY.GET_ACTION_MCP_SERVER_LIST],
      });
    },
    // onError: ({ message }) => {
    //   showErrorToast(message ?? "Action package import failed.");
    // },
  });

  return {
    importActionMCPServerMutate,
    isPending,
  };
}

export function useCreateActionMCPServer() {
  const queryClient = useQueryClient();
  const { addItem } = useActionStore();

  const { mutateAsync: createActionMCPServerMutate, isPending } = useMutation({
    mutationFn: (data: MCPServerConfigRequest) => createActionMCPServer(data),
    onSuccess: ({ message, data }) => {
      // Add to Zustand store optimistically
      if (data?.id) {
        const newItem: ActionServiceListResponse = {
          id: data.id,
          name: data.name,
          description: data.description,
          version: data.version,
          status: data.status,
          total_tools: data.total_tools,
          tools: data.tools,
          transport: data.transport,
        };
        addItem(newItem);
      }
      showSuccessToast(message ?? "Action package created successfully.");
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEY.GET_ACTION_MCP_SERVER_LIST],
      });
    },
    // onError: ({ message }) => {
    //   showErrorToast(message ?? "Action package create failed.");
    // },
  });

  return {
    createActionMCPServerMutate,
    isPending,
  };
}

export function useDeleteActionMCPServer() {
  const queryClient = useQueryClient();
  const { deleteItem } = useActionStore();

  const { mutateAsync: deleteActionMCPServerMutate, isPending } = useMutation({
    mutationFn: (id: string) => deleteActionMCPServer(id),
    onSuccess: ({ message }, id) => {
      showSuccessToast(message ?? "Action package deleted successfully.");
      deleteItem(id);
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEY.GET_ACTION_MCP_SERVER_LIST],
      });
    },
    // onError: ({ message }) => {
    //   showErrorToast(message ?? "Action package delete failed.");
    // },
  });

  return {
    deleteActionMCPServerMutate,
    isPending,
  };
}

export function useRefreshActionMCPServer() {
  const queryClient = useQueryClient();
  const { updateItem } = useActionStore();

  const {
    mutateAsync: refreshActionMCPServerMutate,
    isPending: isRefreshPending,
    variables: refreshingId,
  } = useMutation({
    mutationFn: (id: string) => refreshActionMCPServer(id),
    onSuccess: ({ message, data }) => {
      const updatedItem: ActionServiceListResponse = {
        id: data.id,
        name: data.name,
        description: data.description,
        version: data.version,
        status: data.status,
        total_tools: data.total_tools,
        tools: data.tools,
        transport: data.transport,
      };
      updateItem(data.id, updatedItem);
      showSuccessToast(message ?? "MCP Server refreshed successfully.");
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEY.GET_ACTION_MCP_SERVER_BY_ID, data.id],
      });
    },
    // onError: ({ message }) => {
    //   showErrorToast(message ?? "MCP Server refresh failed.");
    // },
  });
  return {
    refreshActionMCPServerMutate,
    isRefreshPending,
    refreshingId,
  };
}

export function useUpdateActionMCPServer(id?: string) {
  const queryClient = useQueryClient();
  const { updateItem } = useActionStore();

  const { mutateAsync: updateActionMCPServerMutate, isPending } = useMutation({
    mutationFn: (data: MCPServerConfigRequest) =>
      updateActionMCPServerStreamableHttp(id!, data),
    onSuccess: ({ message, data }) => {
      // Update Zustand store optimistically
      if (id) {
        const updatedItem: ActionServiceListResponse = {
          id: id,
          name: data.name,
          description: data.description,
          version: data.version,
          status: data.status,
          total_tools: data.total_tools,
          tools: data.tools,
          transport: data.transport,
        };
        updateItem(id, updatedItem);
      }
      showSuccessToast(message ?? "Action package updated successfully.");
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEY.GET_ACTION_MCP_SERVER_BY_ID, id],
      });
    },
    // onError: ({ message }) => {
    //   showErrorToast(message ?? "Action package update failed.");
    // },
  });

  const {
    mutateAsync: updateActionMCPServerStdioMutate,
    isPending: isPendingStdio,
  } = useMutation({
    mutationFn: ({
      data,
      file,
    }: {
      data: MCPServerConfigRequest;
      file: File;
    }) => updateActionMCPServerStdio(id!, data, file),
    onSuccess: ({ message, data }) => {
      // Update Zustand store optimistically
      if (id) {
        const updatedItem: ActionServiceListResponse = {
          id: id,
          name: data.name,
          description: data.description,
          version: data.version,
          status: data.status,
          total_tools: data.total_tools,
          tools: data.tools,
          transport: data.transport,
        };
        updateItem(id, updatedItem);
      }
      showSuccessToast(message ?? "Action package updated successfully.");
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEY.GET_ACTION_MCP_SERVER_BY_ID, id],
      });
    },
    // onError: ({ message }) => {
    //   showErrorToast(message ?? "Action package update failed.");
    // },
  });

  return {
    updateActionMCPServerMutate,
    updateActionMCPServerStdioMutate,
    isPending,
    isPendingStdio,
  };
}