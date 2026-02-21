import { api, ApiResponse } from "@/lib/axios";
import { ListAuditLogsResponse } from "@/types/audit-logs";
import { CreateUserRequest, ItemUserResponse } from "@/types/user-management";

export async function createUser(
  request: CreateUserRequest
): Promise<ApiResponse<ItemUserResponse>> {
  return api.post<ApiResponse<ItemUserResponse>>("users", request);
}
export async function getListAuditLogs(
  page: number = 1,
  pageSize: number = 10,
  searchParams: string,
  startDate: string,
  endDate: string,
  statusCode: string,
): Promise<ApiResponse<ListAuditLogsResponse>> {
  return api.get<ApiResponse<ListAuditLogsResponse>>(`audit/api-activities`, {
    params: {
      page,
      page_size: pageSize,
      q: searchParams,
      start_date: startDate,
      end_date: endDate,
      status_code: statusCode,
    },
    paramsSerializer: {
      serialize: (params) => {
        const usp = new URLSearchParams();
        if (params.page !== undefined) usp.set("page", String(params.page));
        if (params.page_size !== undefined)
          usp.set("page_size", String(params.page_size));
        if (params.q) usp.set("q", String(params.q));
        if (params.start_date) usp.set("start_date", String(params.start_date));
        if (params.end_date) usp.set("end_date", String(params.end_date));
        if (params.status_code) usp.set("status_code", String(params.status_code));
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
