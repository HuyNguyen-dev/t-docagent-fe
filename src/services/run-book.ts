import { API_URL } from "../constants/api-url";
import { api, ApiResponse } from "../lib/axios";
import {
  createVersionRBRequest,
  DefaultVersionRequest,
  DetailVersionRBResponse,
  EditVersionRBRequest,
  EditVersionRBResponse,
  ListTemplateRBResponse,
  ListVersionRBResponse,
} from "../types/run-book";

export async function getListVersionRunbook(
  id: string
): Promise<ApiResponse<ListVersionRBResponse[]>> {
  return api.get<ApiResponse<ListVersionRBResponse[]>>(
    `${API_URL.AGENT.AGENT}/${id}/${API_URL.AGENT.RUN_BOOKS}`
  );
}

export async function getVersionDetail(
  name: string,
  version: string
): Promise<ApiResponse<DetailVersionRBResponse>> {
  return api.get<ApiResponse<DetailVersionRBResponse>>(
    `${API_URL.AGENT.RUN_BOOK}/${name}/${API_URL.AGENT.VERSION}/${version}`
  );
}

export async function getDeleteRBByVersion(
  name: string,
  version: string
): Promise<ApiResponse<string | null>> {
  return api.delete<ApiResponse<string | null>>(
    `${API_URL.AGENT.RUN_BOOK}/${name}/${API_URL.AGENT.VERSION}/${version}`
  );
}

export async function setDefaultVersionRB(
  id: string,
  data: DefaultVersionRequest
): Promise<ApiResponse<DefaultVersionRequest>> {
  return api.put<ApiResponse<DefaultVersionRequest>>(
    `${API_URL.AGENT.AGENT}/${id}/${API_URL.AGENT.DEFAULT_RUNBOOKS}`,
    data,
  );
}

export async function createNewVersionRB(
  data: createVersionRBRequest
): Promise<ApiResponse<string | null>> {
  return api.post<ApiResponse<string | null>>(
    `${API_URL.AGENT.RUN_BOOK}`,
    data,
  );
}

export async function putEditVersionRB(
  name: string,
  data: EditVersionRBRequest
): Promise<ApiResponse<EditVersionRBResponse>> {
  return api.put<ApiResponse<EditVersionRBResponse>>(
    `${API_URL.AGENT.RUN_BOOK}/${name}/${API_URL.AGENT.CONTENT}`,
    data,
  );
}

export async function getListTemplateRunbook(): Promise<
  ApiResponse<ListTemplateRBResponse[]>
> {
  return api.get<ApiResponse<ListTemplateRBResponse[]>>(
    `${API_URL.AGENT.RUN_BOOK}/${API_URL.AGENT.TEMPLATE}`,
  );
}
