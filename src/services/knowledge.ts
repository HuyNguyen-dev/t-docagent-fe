import { META_DATA } from "@/constants";
import { API_URL } from "@/constants/api-url";
import { api, ApiResponse } from "@/lib/axios";
import { ApiResponseListKb, ChunkDocumentResponse, CreateKnowledgeRequest, CreateKnowledgeResponse, DeleteDocumentResponse, DetailKnowledgeResponse, ExpandingContextResponse, KbDocumentResponse, KbSettingRequest, KnowledgeBase, KnowledgeBaseItem, ListKbTag, PreviewChunkResponse, RetrievalMode, TagUpdateRequest, UpdateDocumentRequest } from "@/types/knowledge";

export async function getKnowledgeBase(
  page: number = META_DATA.DEFAULT_PAGE,
  pageSize: number = META_DATA.DEFAULT_VIEW_MORE_SIZE,
): Promise<ApiResponse<KnowledgeBase>> {
  return api.get<ApiResponse<KnowledgeBase>>(
    `${API_URL.KNOWLEDGE.KNOWLEDGE_BASE}/${API_URL.KNOWLEDGE.DATASETS}`,
    {
      params: {
        page,
        page_size: pageSize,
      },
    }
  );
}
export async function createKnowledge(
  request: CreateKnowledgeRequest,
  signal?: AbortSignal
): Promise<ApiResponse<CreateKnowledgeResponse>> {
  const formData = new FormData();
  formData.append("file", request.file);
  formData.append("kb_input", request.kb_input);
  return api.post<ApiResponse<CreateKnowledgeResponse>>(
    `${API_URL.KNOWLEDGE.KNOWLEDGE_BASE}/${API_URL.KNOWLEDGE.DATASET}/${API_URL.KNOWLEDGE.FROM_FILE}`,
    formData,
    {
      headers: {
        "Content-Type": "multipart/form-data",
      },
      params: {
        kb_input: request.kb_input,
      },
      signal
    }
  );
}
export async function previewChunk(
  file: File,
  chunk_length: number,
  chunk_overlap: number,
  chunking_mode: string,
  signal?: AbortSignal
): Promise<ApiResponse<PreviewChunkResponse>> {
  const formData = new FormData();
  formData.append("file", file);
  return api.post<ApiResponse<PreviewChunkResponse>>(
    `${API_URL.KNOWLEDGE.KNOWLEDGE_BASE}/${API_URL.KNOWLEDGE.CHUNKS}/${API_URL.KNOWLEDGE.PREVIEW}`,
    formData,
    {
      headers: {
        "Content-Type": "multipart/form-data",
      },
      params: {
        chunking_mode,
        chunk_length,
        chunk_overlap,
      },
      signal,
      skipErrorToast: true
    },
  );
}
export async function createEmptyKb(
  kb_name: string,
  description: string,
): Promise<ApiResponse<string>> {
  return api.post<ApiResponse<string>>(
    `${API_URL.KNOWLEDGE.KNOWLEDGE_BASE}/${API_URL.KNOWLEDGE.DATASETS}`,
    {
      kb_name,
      description
    }
  );
}

export async function getListKnowledge(
  page: number = META_DATA.DEFAULT_PAGE,
  pageSize: number = META_DATA.DEFAULT_PAGE_SIZE,
  search: string | undefined,
  tags: string[],
): Promise<ApiResponse<ApiResponseListKb<KnowledgeBaseItem[]>>> {
  return api.get<ApiResponse<ApiResponseListKb<KnowledgeBaseItem[]>>>(
    `${API_URL.KNOWLEDGE.KNOWLEDGE_BASE}/${API_URL.KNOWLEDGE.DASHBOARD}`,
    {
      params: {
        page,
        page_size: pageSize,
        search,
        tags,
      },
      paramsSerializer: {
        indexes: null, // serialize to tag=a&tag=b
      },
    }
  );
}

export async function deleteKnowledgeId(
  kb_id: string,
): Promise<ApiResponse<null | string>> {
  return api.delete<ApiResponse<null | string>>(
    `${API_URL.KNOWLEDGE.KNOWLEDGE_BASE}/${API_URL.KNOWLEDGE.DATASETS}/${kb_id}`
  );
}
export async function getListKbDocument(
  id: string,
  page: number = META_DATA.DEFAULT_PAGE,
  pageSize: number = META_DATA.DEFAULT_PAGE_SIZE,
  search?: string | undefined,
): Promise<ApiResponse<ApiResponseListKb<KbDocumentResponse[]>>> {
  return api.get<ApiResponse<ApiResponseListKb<KbDocumentResponse[]>>>(
    `${API_URL.KNOWLEDGE.KNOWLEDGE_BASE}/${API_URL.KNOWLEDGE.DATASETS}/${id}/${API_URL.KNOWLEDGE.DOCUMENTS}`,
    {
      params: {
        page,
        page_size: pageSize,
        search,
      },
    }
  );
}
export async function getKbDetail(
  kb_id: string,
): Promise<ApiResponse<DetailKnowledgeResponse>> {
  return api.get<ApiResponse<DetailKnowledgeResponse>>(
    `${API_URL.KNOWLEDGE.KNOWLEDGE_BASE}/${API_URL.KNOWLEDGE.DATASETS}/${kb_id}/${API_URL.KNOWLEDGE.DETAILS}`
  );
}

export async function getKbTagsDropdown(
  search: string,
  active_only: boolean,
  page: number = META_DATA.DEFAULT_PAGE,
  pageSize: number = META_DATA.DEFAULT_PAGE_SIZE,
): Promise<ApiResponse<ApiResponseListKb<ListKbTag[]>>> {
  return api.get<ApiResponse<ApiResponseListKb<ListKbTag[]>>>(
    `${API_URL.KNOWLEDGE.KNOWLEDGE_BASE}/${API_URL.KNOWLEDGE.TAGS}/${API_URL.KNOWLEDGE.DROPDOWN}`,
    {
      params: {
        page,
        page_size: pageSize,
        search,
        active_only
      }
    }
  );
}

export async function updateKbSettings(
  kb_id: string,
  data: KbSettingRequest
): Promise<ApiResponse<string | null>> {
  return api.put<ApiResponse<string | null>>(
    `${API_URL.KNOWLEDGE.KNOWLEDGE_BASE}/${API_URL.KNOWLEDGE.DATASETS}/${kb_id}`,
    data
  );
}
// document
export async function addFileKnowledge(
  kb_id: string,
  parser_type: string,
  config: string,
  file: File,
  signal?: AbortSignal
): Promise<ApiResponse<string>> {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("config", config);
  return api.post<ApiResponse<string>>(
    `${API_URL.KNOWLEDGE.KNOWLEDGE_BASE}/${API_URL.KNOWLEDGE.DATASETS}/${kb_id}/${API_URL.KNOWLEDGE.INSERT_FILE}`,
    formData,
    {
      headers: {
        "Content-Type": "multipart/form-data",
      },
      params: {
        parser_type,
        config
      },
      signal
    }
  );
}
export async function getKbDetailDocument(
  kb_id: string,
  doc_id: string
): Promise<ApiResponse<CreateKnowledgeResponse>> {
  return api.get<ApiResponse<CreateKnowledgeResponse>>(
    `${API_URL.KNOWLEDGE.KNOWLEDGE_BASE}/${API_URL.KNOWLEDGE.DATASETS}/${kb_id}/${API_URL.KNOWLEDGE.DOCUMENTS}/${doc_id}`
  );
}

export async function deleteDocumentKbId(
  kb_id: string,
  doc_id: string
): Promise<ApiResponse<DeleteDocumentResponse>> {
  return api.delete<ApiResponse<DeleteDocumentResponse>>(
    `${API_URL.KNOWLEDGE.KNOWLEDGE_BASE}/${API_URL.KNOWLEDGE.DATASETS}/${kb_id}/${API_URL.KNOWLEDGE.DOCUMENTS}/${doc_id}`
  );
}

export async function UpdateDocumentKbId(
  kb_id: string,
  doc_id: string,
  request: UpdateDocumentRequest
): Promise<ApiResponse<string | null>> {
  return api.put<ApiResponse<string | null>>(
    `${API_URL.KNOWLEDGE.KNOWLEDGE_BASE}/${API_URL.KNOWLEDGE.DATASETS}/${kb_id}/${API_URL.KNOWLEDGE.DOCUMENTS}/${doc_id}`,
    request
  );
}

export async function CreateTagKb(
  name: string,
): Promise<ApiResponse<string | null>> {
  return api.post<ApiResponse<string | null>>(
    `${API_URL.KNOWLEDGE.KNOWLEDGE_BASE}/${API_URL.KNOWLEDGE.TAGS}`,
    { name }
  );
}

export async function previewChunkId(
  kb_id: string,
  doc_id: string,
  chunk_length: number,
  chunk_overlap: number,
  chunking_mode: string,
  signal?: AbortSignal
): Promise<ApiResponse<PreviewChunkResponse>> {
  return api.post<ApiResponse<PreviewChunkResponse>>(
    `${API_URL.KNOWLEDGE.KNOWLEDGE_BASE}/${API_URL.KNOWLEDGE.DATASETS}/${kb_id}/${API_URL.KNOWLEDGE.DOCUMENTS}/${doc_id}/${API_URL.KNOWLEDGE.CHUNKS}/${API_URL.KNOWLEDGE.PREVIEW}`,
    null,
    {
      params: {
        chunking_mode,
        chunk_length,
        chunk_overlap
      },
      signal,
      skipErrorToast: true
    }
  );
}

export async function getListChunkDocument(
  id: string,
  doc_id: string,
  page: number = META_DATA.DEFAULT_PAGE,
  pageSize: number = META_DATA.DEFAULT_PAGE_SIZE,
  search?: string | undefined,
): Promise<ApiResponse<ApiResponseListKb<ChunkDocumentResponse[]>>> {
  return api.get<ApiResponse<ApiResponseListKb<ChunkDocumentResponse[]>>>(
    `${API_URL.KNOWLEDGE.KNOWLEDGE_BASE}/${API_URL.KNOWLEDGE.DATASETS}/${id}/${API_URL.KNOWLEDGE.DOCUMENTS}/${doc_id}/${API_URL.KNOWLEDGE.CHUNKS}`,
    {
      params: {
        page,
        page_size: pageSize,
        search,
      },
    }
  );
}
export async function deleteTagId(
  id: string,
): Promise<ApiResponse<null | string>> {
  return api.delete<ApiResponse<null | string>>(
    `${API_URL.KNOWLEDGE.KNOWLEDGE_BASE}/${API_URL.KNOWLEDGE.TAGS}/${id}`
  );
}

export async function updateTagId(
  id: string,
  res: TagUpdateRequest
): Promise<ApiResponse<TagUpdateRequest>> {
  return api.put<ApiResponse<TagUpdateRequest>>(
    `${API_URL.KNOWLEDGE.KNOWLEDGE_BASE}/${API_URL.KNOWLEDGE.TAGS}/${id}`,
    {
      name: res.name,
      is_active: res.is_active
    }
  );
}

export async function addDocumentChunk(
  kb_id: string,
  doc_id: string,
  content: string
): Promise<ApiResponse<boolean | string>> {
  return api.post<ApiResponse<boolean | string>>(
    `${API_URL.KNOWLEDGE.KNOWLEDGE_BASE}/${API_URL.KNOWLEDGE.DATASETS}/${kb_id}/${API_URL.KNOWLEDGE.DOCUMENTS}/${doc_id}/${API_URL.KNOWLEDGE.CHUNKS}`,
    {
      content
    }
  );
}

export async function updateDocumentChunk(
  kb_id: string,
  doc_id: string,
  chunk_id: string,
  content: string
): Promise<ApiResponse<boolean | string>> {
  return api.put<ApiResponse<boolean | string>>(
    `${API_URL.KNOWLEDGE.KNOWLEDGE_BASE}/${API_URL.KNOWLEDGE.DATASETS}/${kb_id}/${API_URL.KNOWLEDGE.DOCUMENTS}/${doc_id}/${API_URL.KNOWLEDGE.CHUNKS}/${chunk_id}`,
    {
      content
    }
  );
}

export async function deleteDocumentChunk(
  kb_id: string,
  doc_id: string,
  chunk_ids: string[],
): Promise<ApiResponse<boolean | string>> {
  return api.delete<ApiResponse<boolean | string>>(
    `${API_URL.KNOWLEDGE.KNOWLEDGE_BASE}/${API_URL.KNOWLEDGE.DATASETS}/${kb_id}/${API_URL.KNOWLEDGE.DOCUMENTS}/${doc_id}/${API_URL.KNOWLEDGE.CHUNKS}`,
    {
      chunk_ids
    }
  );
}

export async function queryExpandingContext(
  kb_id: string,
  query: string,
  res: RetrievalMode | undefined
): Promise<ApiResponse<ExpandingContextResponse>> {
  return api.post<ApiResponse<ExpandingContextResponse>>(
    `${API_URL.KNOWLEDGE.KNOWLEDGE_BASE}/${API_URL.KNOWLEDGE.DATASETS}/${kb_id}/${API_URL.KNOWLEDGE.QUERY}`,
    res, 
    {
      params: {
        query,
      },
      skipErrorToast: true
    }
  );
}