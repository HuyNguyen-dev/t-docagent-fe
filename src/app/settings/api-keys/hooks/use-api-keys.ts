import { showSuccessToast } from "@/components/custom/toast";
import QUERY_KEY from "@/lib/tanstack-query/query-keys";
import {
  createToken,
  deleteToken,
  getListTokens,
  getScopes,
  getToken,
  revokeToken,
} from "@/services/api-keys";
import { CreateTokenRequest, CreateTokenResponse, Scopes, TokenDataResponse } from "@/types/api-keys";
import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { AxiosError } from "axios";
import { useMemo } from "react";

export function useGetListTokens() {
  const pageSizeScrolls = 20;
  const { data, fetchNextPage, hasNextPage, isFetchingNextPage, isLoading } =
    useInfiniteQuery({
      queryKey: [QUERY_KEY.GET_LIST_TOKENS, pageSizeScrolls],
      initialPageParam: 1,
      queryFn: async ({ pageParam }) => {
        const response = await getListTokens(pageParam, pageSizeScrolls);
        return response.data;
      },
      getNextPageParam: (lastPage) => {
        const { page, total_pages } = lastPage.metadata;
        return page < total_pages ? page + 1 : undefined;
      },
    });

  // Flatten all pages into a single array - return raw API data
  const flatData: CreateTokenResponse[] = useMemo(() => {
    if (!data?.pages) return [];

    const result = data.pages.flatMap((page) => {
      if (!page?.items) {
        return [];
      }
      return (page.items as unknown as CreateTokenResponse[]) || [];
    });
    return result;
  }, [data]);

  return {
    data: flatData,
    isLoading,
    fetchNextPage,
    hasNextPage: !!hasNextPage,
    isFetchingNextPage,
  };
}

export function useScopes() {
  const { data, isLoading } = useQuery<Scopes[], AxiosError>({
    queryKey: [QUERY_KEY.GET_SCOPES],
    queryFn: async () => {
      const response = await getScopes();
      return response.data;
    },
  });
  return {
    data,
    isLoading,
  };
}

export function useCreateToken() {
  const queryClient = useQueryClient();
  const { mutateAsync: createTokenMutate, isPending: isPendingCreateToken } =
    useMutation({
      mutationFn: (data: CreateTokenRequest) => createToken(data),
      onSuccess: ({ message }) => {
        showSuccessToast(message ?? "Token created successfully");
        queryClient.invalidateQueries({
          queryKey: [QUERY_KEY.GET_LIST_TOKENS],
        });
      },
    });

  return {
    createTokenMutate,
    isPendingCreateToken,
  };
}

export function useDeleteToken() {
  const queryClient = useQueryClient();
  const { mutateAsync: deleteTokenMutate, isPending: isPendingDeleteToken } =
    useMutation({
      mutationFn: (tokenId: string) => deleteToken(tokenId),
      onSuccess: ({ message }) => {
        showSuccessToast(message ?? "Token deleted successfully");
        queryClient.invalidateQueries({
          queryKey: [QUERY_KEY.GET_LIST_TOKENS],
        });
      },
    });
  return {
    deleteTokenMutate,
    isPendingDeleteToken,
  };
}

export function useRevokeToken() {
  const queryClient = useQueryClient();
  const { mutateAsync: revokeTokenMutate, isPending: isPendingRevokeToken } =
    useMutation({
      mutationFn: (tokenId: string) => revokeToken(tokenId),
      onSuccess: ({ message }) => {
        showSuccessToast(message ?? "Token revoked successfully");
        queryClient.invalidateQueries({
          queryKey: [QUERY_KEY.GET_LIST_TOKENS],
        });
      },
    });
  return {
    revokeTokenMutate,
    isPendingRevokeToken,
  };
}

export function useGetToken(tokenId: string) {
  const { data, isLoading: isLoadingGetToken } = useQuery<
    TokenDataResponse,
    AxiosError
  >({
    queryKey: [QUERY_KEY.GET_TOKEN, tokenId],
    queryFn: async () => {
      const response = await getToken(tokenId);
      return response.data;
    },
  });
  return {
    data,
    isLoadingGetToken,
  };
}
