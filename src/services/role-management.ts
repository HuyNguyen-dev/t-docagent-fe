import { api, ApiResponse } from "@/lib/axios";
import { CreateRoleRequest, ItemRoleResponse, UpdateRoleRequest } from "@/types/role-management";

export async function getListRoles(): Promise<ApiResponse<ItemRoleResponse[]>> {
  return api.get<ApiResponse<ItemRoleResponse[]>>("roles");
}

export async function createRole(
  request: CreateRoleRequest
): Promise<ApiResponse<ItemRoleResponse>> {
  return api.post<ApiResponse<ItemRoleResponse>>("roles", request);
}

export async function deleteRole(
  roleId: string
): Promise<ApiResponse<boolean>> {
  return api.delete<ApiResponse<boolean>>(`roles/${roleId}`);
}

export async function updateRole(
  roleId: string,
  request: UpdateRoleRequest
): Promise<ApiResponse<ItemRoleResponse>> {
  return api.put<ApiResponse<ItemRoleResponse>>(
    `roles/${roleId}/scopes`,
    request
  );
}

export async function getListRoleNames(
  includeOwner: boolean = false
): Promise<ApiResponse<Record<string, string>>> {
  return api.get<ApiResponse<Record<string, string>>>("roles/names", {
    params: {
      include_owner: includeOwner,
    },
  });
}
