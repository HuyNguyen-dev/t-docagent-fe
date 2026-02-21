import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createUser,
  deleteUser,
  getListUser,
  resetPassword,
  updateUser,
} from "@/services/user-management";
import { showSuccessToast } from "@/components/custom/toast";
import QUERY_KEY from "@/lib/tanstack-query/query-keys";
import { AxiosError } from "axios";
import { useState } from "react";
import { useDebounce } from "@/utils/debounce";
import { META_DATA } from "@/constants";
import { CreateUserRequest, ListUserResponse } from "@/types/user-management";

export function useCreateUser() {
  const queryClient = useQueryClient();
  const { mutateAsync: createUserMutate, isPending: isPendingCreateUser } =
    useMutation({
      mutationFn: (data: CreateUserRequest) => createUser(data),
      onSuccess: ({ message }) => {
        showSuccessToast(message ?? "Role created successfully");
        queryClient.invalidateQueries({
          queryKey: [QUERY_KEY.GET_LIST_USER],
        });
      },
    });

  return {
    createUserMutate,
    isPendingCreateUser,
  };
}

export function useListUser() {
  const [searchParams, setSearchParams] = useState<string>("");
  const [roleFilter, setRoleFilter] = useState<string[]>([]);
  const [statusFilter, setStatusFilter] = useState<string[]>([]);
  const debouncedSearchParams = useDebounce(searchParams, 500);
  const [pagination, setPagination] = useState<{
    pageIndex: number;
    pageSize: number;
  }>({
    pageIndex: META_DATA.DEFAULT_PAGE - 1,
    pageSize: META_DATA.DEFAULT_PAGE_SIZE,
  });

  const { data, isLoading } = useQuery<ListUserResponse, AxiosError>({
    queryKey: [
      QUERY_KEY.GET_LIST_USER,
      debouncedSearchParams,
      roleFilter,
      statusFilter,
      pagination.pageIndex + 1,
      pagination.pageSize,
    ],
    queryFn: async () => {
      const response = await getListUser(
        pagination.pageIndex + 1,
        pagination.pageSize,
        debouncedSearchParams,
        roleFilter,
        statusFilter
      );
      return response.data;
    },
  });

  return {
    data,
    isLoading,
    searchParams,
    setSearchParams,
    roleFilter,
    setRoleFilter,
    statusFilter,
    setStatusFilter,
    isDebouncing: searchParams !== debouncedSearchParams,
    pagination,
    setPagination,
  };
}

export function useDeleteUser() {
  const queryClient = useQueryClient();
  const { mutateAsync: deleteUserMutate, isPending: isPendingDeleteUser } =
    useMutation({
      mutationFn: (userId: string) => deleteUser(userId),
      onSuccess: ({ message }) => {
        showSuccessToast(message ?? "User deleted successfully");
        queryClient.invalidateQueries({
          queryKey: [QUERY_KEY.GET_LIST_USER],
        });
      },
    });

  return {
    deleteUserMutate,
    isPendingDeleteUser,
  };
}

export function useUpdateUser() {
  const queryClient = useQueryClient();
  const { mutateAsync: updateUserMutate, isPending: isPendingUpdateUser } =
    useMutation({
      mutationFn: ({
        userId,
        payload,
      }: {
        userId: string;
        payload: { name?: string; role?: string; status?: string };
      }) => updateUser(userId, payload),
      onSuccess: ({ message }) => {
        showSuccessToast(message ?? "User updated successfully");
        queryClient.invalidateQueries({ queryKey: [QUERY_KEY.GET_LIST_USER] });
      },
    });

  return { updateUserMutate, isPendingUpdateUser };
}

export function useResetPassword() {
  const {
    mutateAsync: resetPasswordMutate,
    isPending: isPendingResetPassword,
  } = useMutation({
    mutationFn: (userId: string) => resetPassword(userId),
    onSuccess: ({ message }) => {
      showSuccessToast(message ?? "Password reset successfully");
    },
  });

  return { resetPasswordMutate, isPendingResetPassword };
}
