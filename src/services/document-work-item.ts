import { API_URL } from "@/constants/api-url";
import axios, { api, ApiResponse } from "@/lib/axios";
import { CreateConversationRequest, UseActionListParams, UseListAgentConversation } from "@/types/agent";
import { ListDocumentWorkItem } from "@/types/document-type";

export async function getDocumentWorkItem(
  id: string
): Promise<ApiResponse<ListDocumentWorkItem>> {
  return api.get<ApiResponse<ListDocumentWorkItem>>(
    `${API_URL.DOCUMENT_TYPE.WORK_ITEM}/${id}`,
  );
}

export async function downloadWorkItem(download_type: string, dwi_ids: string[]): Promise<void> {
  try {
    const url = `${API_URL.DOCUMENT_TYPE.WORK_ITEM}/download?download_type=${download_type}`;
    const res = await axios.post(url, { dwi_ids }, { responseType: "blob" });
    const nameFile = dwi_ids.length > 1 ? "" : dwi_ids[0];
    const filename = `WorkItem-${download_type}-${nameFile}.zip`;
    const blobUrl = window.URL.createObjectURL(res.data);
    const link = document.createElement("a");
    link.href = blobUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();

    setTimeout(() => URL.revokeObjectURL(blobUrl), 500);
  } catch (error) {
    console.error("Download failed:", error);
  }
}


export async function getAgentConversation({
  agent_id,
  page,
  pageSize,
  q,
  agent_type,
}: UseActionListParams): Promise<ApiResponse<UseListAgentConversation>> {
  return api.get<ApiResponse<UseListAgentConversation>>(
    `${API_URL.AGENT.AGENT}/${agent_id}/${API_URL.AGENT.CONVERSATIONS}?${API_URL.AGENT.AGENT_TYPE}=${agent_type}`,
    {
      params: {
        page,
        page_size: pageSize,
        q,
      },
    }
  );
}
export async function createAgentConversation(
  request: CreateConversationRequest
): Promise<ApiResponse<string>> {
  return api.post<ApiResponse<string>>(API_URL.AGENT.CONVERSATION, request);
}
