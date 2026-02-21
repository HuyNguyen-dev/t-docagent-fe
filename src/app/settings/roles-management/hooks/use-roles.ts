import { showSuccessToast } from "@/components/custom/toast";
import QUERY_KEY from "@/lib/tanstack-query/query-keys";
import {
  createRole,
  getListRoles,
  deleteRole,
  updateRole,
  getListRoleNames,
} from "@/services/role-management";
import { CreateRoleRequest, ItemRoleResponse, UpdateRoleRequest } from "@/types/role-management";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AxiosError } from "axios";

export function useListRoles() {
  const { data, isFetching } = useQuery<ItemRoleResponse[], AxiosError>({
    queryKey: [QUERY_KEY.GET_LIST_ROLES],
    queryFn: async () => {
      const response = await getListRoles();
      return response.data;
    },
  });

  return {
    data,
    rolesSystem: data?.filter((role) => role.is_system_role) || [],
    rolesCustom: data?.filter((role) => !role.is_system_role) || [],
    isFetching,
  };
}

export function useCreateRole() {
  const queryClient = useQueryClient();
  const { mutateAsync: createRoleMutate, isPending: isPendingCreateRole } =
    useMutation({
      mutationFn: (data: CreateRoleRequest) => createRole(data),
      onSuccess: ({ message }) => {
        showSuccessToast(message ?? "Role created successfully");
        queryClient.invalidateQueries({
          queryKey: [QUERY_KEY.GET_LIST_ROLES],
        });
        queryClient.invalidateQueries({
          queryKey: [QUERY_KEY.GET_LIST_ROLE_NAMES],
          refetchType: 'none',
        });
      },
    });

  return {
    createRoleMutate,
    isPendingCreateRole,
  };
}

export function useDeleteRole() {
  const queryClient = useQueryClient();
  const { mutateAsync: deleteRoleMutate, isPending: isPendingDeleteRole } =
    useMutation({
      mutationFn: (roleId: string) => deleteRole(roleId),
      onSuccess: ({ message }) => {
        showSuccessToast(message ?? "Role deleted successfully");
        queryClient.invalidateQueries({
          queryKey: [QUERY_KEY.GET_LIST_ROLES],
        });
        queryClient.invalidateQueries({
          queryKey: [QUERY_KEY.GET_LIST_ROLE_NAMES],
          refetchType: 'none',
        });
      },
    });

  return {
    deleteRoleMutate,
    isPendingDeleteRole,
  };
}

export function useUpdateRole() {
  const queryClient = useQueryClient();
  const { mutateAsync: updateRoleMutate, isPending: isPendingUpdateRole } =
    useMutation({
      mutationFn: ({
        roleId,
        request,
      }: {
        roleId: string;
        request: UpdateRoleRequest;
      }) => updateRole(roleId, request),
      onSuccess: ({ message }) => {
        showSuccessToast(message ?? "Role updated successfully");
        queryClient.invalidateQueries({
          queryKey: [QUERY_KEY.GET_LIST_ROLES],
        });
        queryClient.invalidateQueries({
          queryKey: [QUERY_KEY.GET_LIST_ROLE_NAMES],
          refetchType: 'none',
        });
      },
    });
  return {
    updateRoleMutate,
    isPendingUpdateRole,
  };
}

export function useListRoleNames(includeOwner: boolean = false) {
  const { data: roleNames, isFetching: isFetchingRoleNames } = useQuery<
    Record<string, string>,
    AxiosError
  >({
    queryKey: [QUERY_KEY.GET_LIST_ROLE_NAMES, includeOwner],
    queryFn: async () => {
      const response = await getListRoleNames(includeOwner);
      return response.data;
    },
  });
  return {
    roleNames,
    isFetchingRoleNames,
  };
}
