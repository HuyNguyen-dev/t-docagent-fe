import { api, ApiResponse } from "@/lib/axios";
import {
  ActionServiceListResponse,
  MCPServerConfigRequest,
} from "@/types/actions";
import { ApiResponseList } from "@/types/document-type";

export async function getActionMCPServerList(
  page: number = 1,
  pageSize: number = 10,
  searchParams: string = ""
): Promise<ApiResponse<ApiResponseList<ActionServiceListResponse[]>>> {
  return api.get<ApiResponse<ApiResponseList<ActionServiceListResponse[]>>>(
    "action-package",
    {
      params: {
        page,
        page_size: pageSize,
        q: searchParams,
      },
    }
  );
}

export async function getActionMCPServerById(
  id: string
): Promise<ApiResponse<MCPServerConfigRequest>> {
  return api.get<ApiResponse<MCPServerConfigRequest>>(
    `action-package/${id}`
  );
}

export async function createActionMCPServer(
  data: MCPServerConfigRequest
): Promise<ApiResponse<ActionServiceListResponse>> {
  return api.post<ApiResponse<ActionServiceListResponse>>(
    `action-package/create/streamable-http`,
    data
  );
}

export async function importActionMCPServer(
  data: MCPServerConfigRequest,
  file: File
): Promise<ApiResponse<ActionServiceListResponse>> {
  const formData = new FormData();
  formData.append("action_package_input", JSON.stringify(data));
  if (file) {
    formData.append("file_script", file);
  }
  return api.post<ApiResponse<ActionServiceListResponse>>(
    `action-package/create/stdio`,
    formData,
    {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    }
  );
}

export async function deleteActionMCPServer(
  id: string
): Promise<ApiResponse<MCPServerConfigRequest>> {
  return api.delete<ApiResponse<MCPServerConfigRequest>>(
    `action-package/${id}`
  );
}

export async function updateActionMCPServerStreamableHttp(
  id: string,
  data: MCPServerConfigRequest
): Promise<ApiResponse<ActionServiceListResponse>> {
  return api.put<ApiResponse<ActionServiceListResponse>>(
    `action-package/${id}/streamable-http`,
    data
  );
}

export async function updateActionMCPServerStdio(
  id: string,
  data: MCPServerConfigRequest,
  file: File
): Promise<ApiResponse<ActionServiceListResponse>> {
  const formData = new FormData();
  formData.append("action_package_update", JSON.stringify(data));
  if (file) {
    formData.append("file_script", file);
  }
  return api.put<ApiResponse<ActionServiceListResponse>>(
    `action-package/${id}/stdio`,
    formData,
    {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    }
  );
}

export async function refreshActionMCPServer(
  id: string
): Promise<ApiResponse<ActionServiceListResponse>> {
  return api.post<ApiResponse<ActionServiceListResponse>>(
    `action-package/${id}/refresh`,
    undefined
  );
}
