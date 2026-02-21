import { showSuccessToast } from "@/components/custom/toast";
import QUERY_KEY from "@/lib/tanstack-query/query-keys";
import {
  activeDtConfigExtract,
  getDocumentTypeById,
  saveDtConfigExtract,
} from "@/services/document-type";
import {
  IFormValues,
  DtConfigExtractRequest,
  DtConfigExtractResponse,
} from "@/types/dt-content-configuration";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AxiosError } from "axios";

export const useDefaultValues: IFormValues = {
  fields: [],
  tables: [],
  agentValidation: true,
  documentFormat: false,
  isActivate: false,
};

export function useSaveConfiguration() {
  const queryClient = useQueryClient();
  const { mutateAsync: saveDtConfigExtractMutate, isPending } = useMutation({
    mutationFn: ({ data, id }: { data: DtConfigExtractRequest; id: string }) =>
      saveDtConfigExtract(data, id),
    onSuccess: ({ message }, variables) => {
      showSuccessToast(message ?? "Save configuration successfully");
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEY.GET_DT_CONTENT_CONFIG_BY_ID, variables.id],
      });
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEY.GET_LIST_FORMAT],
      });
    },
    // onError: ({ message }) => {
    //   showErrorToast(message ?? "Failed to save configuration");
    // },
  });
  return {
    saveDtConfigExtractMutate,
    isPending,
  };
}

export function useDocumentTypeById(id?: string) {
  // const { data: discoverData } = useDtDiscoverAnnotateStore();
  const { data, isLoading } = useQuery<DtConfigExtractResponse, AxiosError>({
    queryKey: [QUERY_KEY.GET_DT_CONTENT_CONFIG_BY_ID, id],
    queryFn: async () => {
      const response = await getDocumentTypeById(id!);
      return response.data;
    },
    // enabled: !!id && !discoverData,
    enabled: !!id,
  });

  return {
    // configuration: discoverData ?? data,
    configuration: data,
    isLoadingDtTypeById: isLoading,
  };
}

export function useActiveConfiguration() {
  const queryClient = useQueryClient();
  const { mutateAsync: activeDtConfigExtractMutate, isPending } = useMutation({
    mutationFn: ({ data, id }: { data: DtConfigExtractRequest; id: string }) =>
      activeDtConfigExtract(data, id),
    onSuccess: ({ message }, variables) => {
      showSuccessToast(message ?? "Active configuration successfully");
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEY.GET_DT_CONTENT_CONFIG_BY_ID, variables.id],
        refetchType: 'none',
      });
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEY.GET_LIST_FORMAT],
      });
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEY.GET_LIST_DASHBOARD],
      });
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEY.GET_LIST_TRAINING],
      });
    },
    // onError: ({ message }) => {
    //   showErrorToast(message ?? "Failed to active configuration");
    // },
  });
  return {
    activeDtConfigExtractMutate,
    isPending,
  };
}
