import { api, ApiResponse } from "@/lib/axios";
import { CreateUserRequest, ItemUserResponse, ListUserResponse } from "@/types/user-management";

export async function createUser(
  request: CreateUserRequest
): Promise<ApiResponse<ItemUserResponse>> {
  return api.post<ApiResponse<ItemUserResponse>>("users", request);
}
export async function getListUser(
  page: number = 1,
  pageSize: number = 10,
  searchParams: string,
  roleFilter?: string[],
  statusFilter?: string[]
): Promise<ApiResponse<ListUserResponse>> {
  return api.get<ApiResponse<ListUserResponse>>(`users`, {
    params: {
      page,
      page_size: pageSize,
      q: searchParams,
      role_filter: roleFilter,
      status_filter: statusFilter?.map((s) => s.toLowerCase()),
    },
    paramsSerializer: {
      serialize: (params) => {
        const usp = new URLSearchParams();
        if (params.page !== undefined) usp.set("page", String(params.page));
        if (params.page_size !== undefined)
          usp.set("page_size", String(params.page_size));
        if (params.q) usp.set("q", String(params.q));
        if (Array.isArray(params.role_filter)) {
          params.role_filter.forEach((v: string) => {
            if (v) usp.append("role_filter", v);
          });
        }
        if (Array.isArray(params.status_filter)) {
          params.status_filter.forEach((v: string) => {
            if (v) usp.append("status_filter", v);
          });
        }

        return usp.toString();
      },
    },
  });
}

export async function deleteUser(
  userId: string
): Promise<ApiResponse<boolean>> {
  return api.delete<ApiResponse<boolean>>(`users/${userId}`);
}

export interface UpdateUserRequest {
  name?: string;
  role?: string;
  status?: string;
}

export async function updateUser(
  userId: string,
  request: UpdateUserRequest
): Promise<ApiResponse<ItemUserResponse>> {
  return api.put<ApiResponse<ItemUserResponse>>(`users/${userId}`, request);
}

export async function resetPassword(
  userId: string
): Promise<ApiResponse<boolean>> {
  return api.put<ApiResponse<boolean>>(`users/${userId}/reset-password`);
}
