import axios, { api, ApiResponse } from "@/lib/axios";
import {
  CreateDocumentRequest,
  CreateDocumentResponse,
  FormatsTable,
  ListDocumentDashboardData,
  ApiResponseList,
  DocumentTypeApiItem,
  DashboardTable,
} from "@/types/document-type";
import { API_URL } from "@/constants/api-url";
import {
  DtConfigExtractRequest,
  DtConfigExtractResponse,
} from "@/types/dt-content-configuration";
import { DtDiscoverAnnotateRequest } from "@/types/document-annotation";
import { META_DATA } from "@/constants";
import {
  ListDocumentTrainingData,
  UpdateDtTrainingStateRequest,
} from "@/types/document-training";
import { AxiosRequestConfig } from "axios";

export async function createDocumentType(
  request: CreateDocumentRequest,
  signal?: AbortSignal
): Promise<ApiResponse<CreateDocumentResponse>> {
  const formData = new FormData();
  formData.append("dt_file", request.file);
  formData.append("dt_name", request.name);
  return api.post<ApiResponse<CreateDocumentResponse>>(
    API_URL.DOCUMENT_TYPE.ITEM,
    formData,
    {
      headers: {
        "Content-Type": "multipart/form-data",
      },
      signal, // Pass AbortSignal to axios
    }
  );
}
export async function importDocumentType(
  request: CreateDocumentRequest,
  signal?: AbortSignal
): Promise<ApiResponse<CreateDocumentResponse>> {
  const formData = new FormData();
  formData.append("file", request.file);
  formData.append("dt_name", request.name);
  return api.post<ApiResponse<CreateDocumentResponse>>(
    `${API_URL.DOCUMENT_TYPE.ITEM}/${API_URL.DOCUMENT_TYPE.IMPORT}`,
    formData,
    {
      headers: {
        "Content-Type": "multipart/form-data",
      },
      signal,
      params: {
        dt_name: request.name
      }
    }
  );
}
function triggerDownload(blob: Blob, filename: string) {
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.URL.revokeObjectURL(url);
}

export async function exportFile(
  url: string,
  fallbackFilename: string,
  options?: AxiosRequestConfig
): Promise<void> {
  try {
    const response = await axios.get(url, {
      ...options,
      responseType: "blob",
    });

    const contentType = response.headers["content-type"];
    const disposition = response.headers["content-disposition"];
    let filename = fallbackFilename;
    if (disposition && disposition.includes("filename=")) {
      const match = disposition.match(/filename\*?=(?:UTF-8''|")?([^\";]+)/);
      if (match && match[1]) {
        filename = decodeURIComponent(match[1]);
      }
    }

    if (contentType && contentType.includes("application/json")) {
      const text = await response.data.text();
      const blob = new Blob([text], { type: "application/json" });
      triggerDownload(blob, filename.endsWith(".json") ? filename : `${filename}.json`);
    } else {
      const blob = new Blob([response.data], {
        type: contentType || "application/octet-stream",
      });
      const ext = filename.endsWith(".zip") ? filename : `${filename}.zip`;
      triggerDownload(blob, ext);
    }
  } catch (error) {
    console.error("Download failed:", error);
  }
}


// Export DocumentType
export async function exportDocumentType(id: string, filename: string): Promise<void> {
  const url = `${API_URL.DOCUMENT_TYPE.ITEM}/${id}/${API_URL.DOCUMENT_TYPE.EXPORT}`;
  await exportFile(url, filename);
}

export async function getDocumentTypes(
  page: number = META_DATA.DEFAULT_PAGE,
  pageSize: number = META_DATA.DEFAULT_PAGE_SIZE,
  search?: string | undefined
): Promise<ApiResponse<ApiResponseList<DocumentTypeApiItem[]>>> {
  return api.get<ApiResponse<ApiResponseList<DocumentTypeApiItem[]>>>(
    API_URL.DOCUMENT_TYPE.ITEM,
    {
      params: {
        page,
        page_size: pageSize,
        q: search,
      },
    }
  );
}

export async function getDocumentTypeById(
  id: string
): Promise<ApiResponse<DtConfigExtractResponse>> {
  return api.get<ApiResponse<DtConfigExtractResponse>>(
    `${API_URL.DOCUMENT_TYPE.ITEM}/${id}`,
  );
}

export async function deleteDocumentTypeById(
  id: string
): Promise<ApiResponse<null | string>> {
  return api.delete<ApiResponse<null | string>>(
    `${API_URL.DOCUMENT_TYPE.ITEM}/${id}`,
  );
}

export async function getDTContentDashboard(
  id: string | number,
  page: number = META_DATA.DEFAULT_PAGE,
  pageSize: number = META_DATA.DEFAULT_PAGE_SIZE,
  q?: string,
  states?: string[],
  time_range?: string
): Promise<ApiResponse<ListDocumentDashboardData<DashboardTable>>> {
  const params = new URLSearchParams();

  params.append("page", String(page));
  params.append("page_size", String(pageSize));
  if (q) params.append("q", q);
  if (time_range) params.append("time_range", time_range);

  if (states && states.length > 0) {
    states.forEach((s) => {
      if (s) params.append("states", s);
    });
  }

  const queryString = params.toString();
  const fullUrl = `${API_URL.DOCUMENT_TYPE.ITEM}/${id}/${API_URL.DOCUMENT_TYPE.CONTENT_DASHBOARD}?${queryString}`;
  return api.get<ApiResponse<ListDocumentDashboardData<DashboardTable>>>(
    `${fullUrl}`,
  );
}

export async function getDocTyContentFormats(): Promise<FormatsTable[]> {
  return api.get<FormatsTable[]>(API_URL.DOCUMENT_TYPE.CONTENT_FORMATS);
}

export async function getListContentTraining(
  id: string | number,
  q: string,
  page: number = META_DATA.DEFAULT_PAGE,
  pageSize: number = META_DATA.DEFAULT_PAGE_SIZE,
  states?: string[],
  time_range?: string
): Promise<ApiResponse<ListDocumentTrainingData>> {
  const params = new URLSearchParams();

  params.append("page", String(page));
  params.append("page_size", String(pageSize));
  if (q) params.append("q", q);
  if (time_range) params.append("time_range", time_range);

  if (states && states.length > 0) {
    states.forEach((s) => {
      if (s) params.append("states", s);
    });
  }

  const queryString = params.toString();
  const fullUrl = `${API_URL.DOCUMENT_TYPE.ITEM}/${id}/${API_URL.DOCUMENT_TYPE.CONTENT_TRAINING}?${queryString}`;
  return api.get<ApiResponse<ListDocumentTrainingData>>(`${fullUrl}`);
}

export async function saveDtConfigExtract(
  data: DtConfigExtractRequest,
  id: string
): Promise<ApiResponse<DtConfigExtractResponse>> {
  return api.put<ApiResponse<DtConfigExtractResponse>>(
    `${API_URL.DOCUMENT_TYPE.SAVE_CONFIGURATION}/${id}`,
    data,
  );
}

export async function createDtDiscoverAnnotate(
  request: DtDiscoverAnnotateRequest
): Promise<ApiResponse<DtConfigExtractResponse>> {
  const formData = new FormData();
  const zipFile = new File([request.zip_file], "annotated.zip", {
    type: "application/zip",
  });

  formData.append("zip_file", zipFile);
  formData.append("annotation_config", request.annotation_config);
  formData.append("dt_id", request.dt_id);
  const response = await api.post<ApiResponse<DtConfigExtractResponse>>(
    API_URL.DOCUMENT_TYPE.DISCOVER_ANNOTATE,
    formData,
    {
      headers: {
        "Content-Type": "multipart/form-data",
      }
    }
  );

  return response;
}

export async function activeDtConfigExtract(
  data: DtConfigExtractRequest,
  id: string
): Promise<ApiResponse<DtConfigExtractResponse>> {
  return api.post<ApiResponse<DtConfigExtractResponse>>(
    `${API_URL.DOCUMENT_TYPE.ITEM}/${id}/${API_URL.DOCUMENT_TYPE.ACTIVE_CONFIGURATION}`,
    data,
  );
}

export async function updateDtTrainingState(
  data: UpdateDtTrainingStateRequest
): Promise<ApiResponse<Array<string> | null>> {
  return api.put<ApiResponse<Array<string> | null>>(
    `${API_URL.DOCUMENT_TYPE.CONTENT_FORMATS}/${API_URL.DOCUMENT_TYPE.STATE}/${API_URL.DOCUMENT_TYPE.UPDATE}`,
    data,
  );
}
export async function deleteDocumentTypeDashboard(
  data: string[]
): Promise<ApiResponse<string | null>> {
  return api.delete<ApiResponse<string | null>>(
    `${API_URL.DOCUMENT_TYPE.WORK_ITEM}`,
    {
      dwi_ids: data,
    }
  );
}

export async function validateNameDocumentType(
  name: string
): Promise<ApiResponse<string> | null> {
  return api.post<ApiResponse<string> | null>(
    `${API_URL.DOCUMENT_TYPE.ITEM}/${API_URL.DOCUMENT_TYPE.VALIDATE_NAME}`,
    undefined,
    {
      params: {
        dt_name: name,
      },
    }
  );
}
