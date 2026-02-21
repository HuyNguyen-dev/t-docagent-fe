import {
  AgentConfigExtractResponse,
  AgentImportResponse,
  AgentWorkItem,
  Attachments,
  ConversationChatRequest,
  ConversationHistoryResponse,
  CreateAgentImportRequest,
  CreateAgentRequest,
  KbDatasetResponse,
  UseActionListParams,
  UseListAgentConversation,
} from "@/types/agent";
import { ActionAgent } from "@/types/agent";
import { API_URL } from "@/constants/api-url";
import { api, ApiResponse } from "@/lib/axios";
import { PRDocumentTable } from "@/types/agent-payment-remittance";
import { AgentTypeApiItem } from "../types/agent";
import {
  ApiResponseList,
  ListDocumentDashboardData,
} from "../types/document-type";
import { META_DATA } from "../constants";
import { ActionServiceListResponse } from "@/types/actions";
import { exportFile } from "./document-type";
import { AgentTemplateResponse } from "@/types/agent-document";

export async function getDocAgentPaymentRemittance(): Promise<
  PRDocumentTable[]
> {
  return api.get<PRDocumentTable[]>(
    API_URL.DOCUMENT_TYPE.DOCUMENT_PAYMENT_REMITTANCE
  );
}

export async function sendMessageStreamAgent(
  agentInput: ConversationChatRequest,
  id: string
) {
  return api.post(
    `${API_URL.AGENT.WORKER_AGENTS}/${id}/${API_URL.AGENT.CHAT}`,
    agentInput
  );
}
export async function getConversationHistory({
  limit = META_DATA.DEFAULT_LIMIT_SIZE,
  offset,
  id,
}: {
  limit?: number;
  offset: number;
  id: string;
}): Promise<ApiResponse<ConversationHistoryResponse>> {
  return api.get<ApiResponse<ConversationHistoryResponse>>(
    `${API_URL.AGENT.CONVERSATION}/${id}/${API_URL.AGENT.HISTORY}`,
    { params: { limit, offset } }
  );
}

export async function getListAgentManagement(
  page: number = META_DATA.DEFAULT_PAGE,
  pageSize: number = META_DATA.DEFAULT_PAGE_SIZE,
  search?: string | undefined,
  agent_type?: string | undefined
): Promise<ApiResponse<ApiResponseList<AgentTypeApiItem[]>>> {
  return api.get<ApiResponse<ApiResponseList<AgentTypeApiItem[]>>>(
    API_URL.DOCUMENT_TYPE.AGENT,
    {
      params: {
        page,
        page_size: pageSize,
        q: search,
        agent_type,
      },
    }
  );
}
export async function getAPIDocumentTypeAgent(
  token?: string
): Promise<ApiResponse<AgentWorkItem[]>> {
  return api.get<ApiResponse<AgentWorkItem[]>>("document-type/list-names", {
    token: token,
    skipAuthHeader: token ? true : false,
  });
}

export async function getListLanguageModel(
  llm_provider: string,
  llm_object: string | undefined
): Promise<ApiResponse<string[]>> {
  return api.get<ApiResponse<string[]>>(
    `${API_URL.AGENT.LARGE_LANGUAGE_MODEL}/${API_URL.AGENT.LIST_MODEL}`,
    { params: { llm_provider, llm_object } }
  );
}
export async function getListAzureModel(): Promise<ApiResponse<string[]>> {
  return api.get<ApiResponse<string[]>>(
    `${API_URL.AGENT.LLM_CONFIGURATIONS}/${API_URL.AGENT.AZURE_NAME}`
  );
}

export async function createNewAgent(
  request: CreateAgentRequest
): Promise<ApiResponse<string>> {
  return api.post<ApiResponse<string>>(API_URL.AGENT.AGENT, request);
}

export async function getListAction(
  data: UseActionListParams
): Promise<ApiResponse<ListDocumentDashboardData<ActionAgent>>> {
  return api.get<ApiResponse<ListDocumentDashboardData<ActionAgent>>>(
    `${API_URL.AGENT.ACTION_PACKAGE}`,
    {
      params: {
        page: data.page,
        page_size: data.pageSize,
        q: data.q,
        filter_no_tools: data.filter_no_tools,
      },
    }
  );
}

export async function getAgentById(
  id: string
): Promise<ApiResponse<AgentConfigExtractResponse>> {
  return api.get<ApiResponse<AgentConfigExtractResponse>>(
    `${API_URL.AGENT.AGENT}/${id}`
  );
}
export async function getAgentActionConnect(
  id: string
): Promise<ApiResponse<ActionServiceListResponse>> {
  return api.get<ApiResponse<ActionServiceListResponse>>(
    `${API_URL.AGENT.AGENT}/${id}/${API_URL.AGENT.REFRESH_ACTION_CONNECT}`
  );
}
export async function updateAgent(
  id: string,
  data: CreateAgentRequest
): Promise<ApiResponse<string>> {
  return api.put<ApiResponse<string>>(`${API_URL.AGENT.AGENT}/${id}`, data);
}

export async function getListAgentByType(
  data: UseActionListParams
): Promise<ApiResponse<UseListAgentConversation>> {
  return api.get<ApiResponse<UseListAgentConversation>>(
    `${API_URL.AGENT.AGENT}/${API_URL.AGENT.LIST}/${API_URL.AGENT.BY_TYPE}`,
    {
      params: {
        agent_type: data.agent_type,
        page: data.page,
        page_size: data.pageSize,
      },
    }
  );
}

export async function deleteConversationById(
  id: string
): Promise<ApiResponse<string | null>> {
  return api.delete<ApiResponse<string | null>>(
    `${API_URL.AGENT.CONVERSATION}/${id}`
  );
}
export async function deleteAgentById(
  id: string
): Promise<ApiResponse<null | string>> {
  return api.delete<ApiResponse<null | string>>(`${API_URL.AGENT.AGENT}/${id}`);
}
export async function updateNameConversation(
  id: string,
  name: string
): Promise<ApiResponse<string>> {
  return api.put<ApiResponse<string>>(
    `${API_URL.AGENT.CONVERSATION}/${id}/${API_URL.AGENT.NAME}`,
    { name }
  );
}

export async function sendMessageConversation(
  agentInput: ConversationChatRequest,
  id: string
) {
  return api.post(
    `${API_URL.AGENT.CONVERSATIONAL_AGENT}/${id}/${API_URL.AGENT.CHAT}`,
    agentInput
  );
}
export async function exportAgentDocument(
  id: string,
  filename: string
): Promise<void> {
  const url = `${API_URL.AGENT.AGENT}/${id}/${API_URL.DOCUMENT_TYPE.EXPORT}`;
  await exportFile(url, filename);
}
export async function importAgent(
  request: CreateAgentImportRequest
): Promise<ApiResponse<AgentImportResponse>> {
  const formData = new FormData();
  formData.append("file", request.file);
  formData.append("agent_name", request.agent_name);
  return api.post<ApiResponse<AgentImportResponse>>(
    `${API_URL.AGENT.AGENT}/${API_URL.DOCUMENT_TYPE.IMPORT}`,
    formData,
    {
      headers: {
        "Content-Type": "multipart/form-data",
      },
      params: {
        agent_name: request.agent_name,
      },
    }
  );
}
export async function getListKbDataset(): Promise<
  ApiResponse<KbDatasetResponse>
> {
  return api.get<ApiResponse<KbDatasetResponse>>(
    `${API_URL.KNOWLEDGE.KNOWLEDGE_BASE}/${API_URL.KNOWLEDGE.DATASETS}`
  );
}
export async function addFileChat(
  id: string,
  files: File | File[]
): Promise<ApiResponse<Attachments[]>> {
  const formData = new FormData();
  const fileArray = Array.isArray(files) ? files : [files];

  fileArray.forEach((file) => {
    formData.append("files", file);
  });
  return api.post<ApiResponse<Attachments[]>>(
    `${API_URL.AGENT.CONVERSATION}/${id}/${API_URL.AGENT.FILES}`,
    formData,
    {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    }
  );
}
export async function deleteFileChat(
  conv_id: string,
  asset_uri: string
): Promise<ApiResponse<string>> {
  const encoded = encodeURIComponent(asset_uri);
  const url = `${API_URL.AGENT.CONVERSATION}/${conv_id}/${API_URL.AGENT.FILES}?asset_uri=${encoded}`;
  return api.delete<ApiResponse<string>>(url);
}

export async function getFileChat(
  conv_id: string
): Promise<ApiResponse<Attachments[]>> {
  const url = `${API_URL.AGENT.CONVERSATION}/${conv_id}/${API_URL.AGENT.FILES}`;
  return api.get<ApiResponse<Attachments[]>>(url);
}

export async function downloadFileChat(
  conv_id: string,
  asset_uris: string[]
): Promise<ApiResponse<string>> {
  const url = `${API_URL.AGENT.CONVERSATION}/${conv_id}/${API_URL.AGENT.FILES}/${API_URL.AGENT.DOWNLOAD}`;
  return api.post<ApiResponse<string>>(url, { asset_uris });
}

export async function getAllAgentTemplate(
  search: string
): Promise<ApiResponse<ApiResponseList<AgentTemplateResponse[]>>> {
  return api.get<ApiResponse<ApiResponseList<AgentTemplateResponse[]>>>(
    `agent/list/templates?page=1&page_size=50`,
    {
      params: {
        q: search,
      },
    }
  );
}

export async function setAgentTemplate(
  id: string,
  is_template: boolean
): Promise<ApiResponse<string>> {
  return api.put<ApiResponse<string>>(`agent/${id}/set-template`, null, {
    params: {
      is_template,
    },
  });
}
