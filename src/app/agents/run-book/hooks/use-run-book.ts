import QUERY_KEY from "@/lib/tanstack-query/query-keys";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AxiosError } from "axios";
import {
  createNewVersionRB,
  getDeleteRBByVersion,
  getListTemplateRunbook,
  getListVersionRunbook,
  getVersionDetail,
  putEditVersionRB,
  setDefaultVersionRB,
} from "@/services/run-book";
import {
  createVersionRBRequest,
  DefaultVersionRequest,
  DeleteVersionRBRequest,
  DetailVersionRBResponse,
  EditVersionRBRequest,
  ListTemplateRBResponse,
  ListVersionRBResponse,
} from "@/types/run-book";
import { showSuccessToast } from "@/components/custom/toast";

export const useListVersionRunbook = (id: string) => {
  const {
    data: dataListVersion,
    isFetching: isFetchingListVersion,
    isLoading: isLoadingListVersion,
    error,
  } = useQuery<ListVersionRBResponse[], AxiosError>({
    queryKey: [QUERY_KEY.GET_LIST_VERSION_RB, id],
    queryFn: async () => {
      const response = await getListVersionRunbook(id);
      return response.data;
    },
    enabled: !!id,
  });

  return {
    dataListVersion,
    isFetchingListVersion,
    isLoadingListVersion,
    error,
  };
};

export const useVersionRunbookDetail = (name: string, version: string) => {
  const {
    data: dataVersionDetail,
    isFetching: isFetchingVersionDetail,
    isLoading: isLoadingVersionDetail,
    error,
  } = useQuery<DetailVersionRBResponse, AxiosError>({
    queryKey: [QUERY_KEY.GET_DETAIL_VERSION_RB, name, version],
    queryFn: async () => {
      const response = await getVersionDetail(name, version);
      return response.data;
    },
    enabled: !!name && !!version,
  });

  return {
    dataVersionDetail,
    isFetchingVersionDetail,
    isLoadingVersionDetail,
    error,
  };
};

export function useDeleteDtByVersion() {
  const queryClient = useQueryClient();
  const {
    mutate: deleteRBByVersion,
    isPending,
    isSuccess: isSuccessDeleteVersion,
  } = useMutation({
    mutationFn: ({ name, version }: DeleteVersionRBRequest) =>
      getDeleteRBByVersion(name, version),
    onSuccess: ({ message }) => {
      showSuccessToast(message ?? "Version run book deleted successfully");
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEY.GET_LIST_VERSION_RB],
      });
    },
    // onError: ({ message }) => {
    //   showErrorToast(message ?? "Failed to delete version run book");
    // },
  });

  return {
    deleteRBByVersion,
    isPending,
    isSuccessDeleteVersion,
  };
}

export function useDefaultVersionRB() {
  const queryClient = useQueryClient();
  const {
    mutate: setDefaultVersion,
    isPending: isPendingSetDefault,
    isSuccess,
  } = useMutation({
    mutationFn: ({ id, data }: { id: string; data: DefaultVersionRequest }) =>
      setDefaultVersionRB(id, data),
    onSuccess: ({ message }) => {
      showSuccessToast(message ?? "Default version setup successful");
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEY.GET_LIST_VERSION_RB],
      });
    },
    // onError: ({ message }) => {
    //   showErrorToast(message ?? "Failed to default version setup");
    // },
  });

  return { setDefaultVersion, isPendingSetDefault, isSuccess };
}

export function useCreateVersionRB() {
  const queryClient = useQueryClient();
  const {
    mutate: createVersionRB,
    isPending: isPendingCreateVersionRB,
    isSuccess: isSuccessCreateRB,
  } = useMutation({
    mutationFn: (data: createVersionRBRequest) => createNewVersionRB(data),
    onSuccess: ({ message }) => {
      showSuccessToast(message ?? "Create new version run book successfully");
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEY.GET_LIST_VERSION_RB],
      });
    },
    // onError: ({ message }) => {
    //   showErrorToast(message ?? "Failed to create new version run book");
    // },
  });

  return {
    createVersionRB,
    isPendingCreateVersionRB,
    isSuccessCreateRB,
  };
}

export function useEditVersionRB() {
  const queryClient = useQueryClient();
  const {
    mutate: editVersionRB,
    isPending: isPendingUpdateRB,
    isSuccess: isSuccessUpdateRB,
  } = useMutation({
    mutationFn: ({
      name,
      data,
    }: {
      name: string;
      data: EditVersionRBRequest;
    }) => putEditVersionRB(name, data),
    onSuccess: ({ message }) => {
      showSuccessToast(message ?? "Update content version run book successful");
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEY.GET_LIST_VERSION_RB],
      });
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEY.GET_DETAIL_VERSION_RB],
      });
    },
    // onError: ({ message }) => {
    //   showErrorToast(message ?? "Failed to update content version run book");
    // },
  });

  return { editVersionRB, isPendingUpdateRB, isSuccessUpdateRB };
}

export const useListTemplateRunbook = () => {
  const {
    data: dataListTemplate,
    isFetching: isFetchingListTemplate,
    isLoading: isLoadingListTemplate,
    error,
  } = useQuery<ListTemplateRBResponse[], AxiosError>({
    queryKey: [QUERY_KEY.GET_LIST_TEMPLATE_RB],
    queryFn: async () => {
      const response = await getListTemplateRunbook();
      return response.data;
    },
  });

  return {
    dataListTemplate,
    isFetchingListTemplate,
    isLoadingListTemplate,
    error,
  };
};
