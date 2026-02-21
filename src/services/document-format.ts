import { api, ApiResponse } from "@/lib/axios";
import {
  CreateDocumentFormatRequest,
  DocumentFormatResult,
  UpdateDocumentFormatRequest,
  DocumentFormatDetailResponse,
  ListDocumentFormatData,
  DtDiscoverMappingRequest,
  ListDFAllResponse,
} from "@/types/document-format";
import { DtConfigExtractResponse } from "@/types/dt-content-configuration";

export async function createDocumentFormat(
  request: CreateDocumentFormatRequest
): Promise<ApiResponse<DocumentFormatResult>> {
  const formData = new FormData();
  formData.append("df_file", request.dfFile);
  formData.append("dt_id", request.dtId);
  formData.append("df_name", request.dfName);

  const response = await api.post<ApiResponse<DocumentFormatResult>>(
    "document-format",
    formData,
    {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    }
  );

  return response;
}

export async function getDocumentFormatsById(
  id: string
): Promise<ApiResponse<DocumentFormatDetailResponse>> {
  return api.get<ApiResponse<DocumentFormatDetailResponse>>(
    `document-format/${id}`
  );
}

export async function saveTrainConfigureDFById(
  id: string,
  request: UpdateDocumentFormatRequest
): Promise<ApiResponse<string | null>> {
  return api.put<ApiResponse<string | null>>(`document-format/${id}`, request);
}

export async function deleteDtFormatById(
  data: string[]
): Promise<ApiResponse<string | null>> {
  return api.delete<ApiResponse<string | null>>(`document-format`, {
    df_ids: data,
  });
}

export async function getListDocumentFormat(
  id: string,
  page: number = 1,
  pageSize: number = 10,
  searchParams: string
): Promise<ApiResponse<ListDocumentFormatData>> {
  return api.get<ApiResponse<ListDocumentFormatData>>(
    `document-type/${id}/document-format`,
    {
      params: {
        page,
        page_size: pageSize,
        q: searchParams,
      },
    }
  );
}

export async function getListDFAll(
  id: string,
  token: string
): Promise<ApiResponse<ListDFAllResponse[]>> {
  return api.get<ApiResponse<ListDFAllResponse[]>>(
    `document-type/${id}/document-format/list-names`,
    {
      skipAuthHeader: true, // Skip default auth header from interceptor
      token: token, // Skip default auth header from interceptor
    }
  );
}

export async function createDtDiscoverMapping(
  request: DtDiscoverMappingRequest
): Promise<ApiResponse<DtConfigExtractResponse>> {
  const formData = new FormData();
  const zipFile = new File([request.zip_file], "annotated.zip", {
    type: "application/zip",
  });

  formData.append("zip_file", zipFile);
  formData.append("df_id", request.df_id);
  formData.append("annotation_config", request.annotation_config);
  formData.append("dt_id", request.dt_id);
  const response = await api.post<ApiResponse<DtConfigExtractResponse>>(
    "document-intelligence/discover-mapping",
    formData,
    {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    }
  );

  return response;
}

export async function trainConfigureDTFormat(
  id: string,
  request: UpdateDocumentFormatRequest
): Promise<ApiResponse<string | null>> {
  return api.post<ApiResponse<string | null>>(
    `document-format/${id}/train`,
    request
  );
}

export async function validateNameDocumentFormat(
  name: string,
  id: string
): Promise<ApiResponse<Array<string> | null>> {
  return api.post<ApiResponse<Array<string> | null>>(
    `document-format/validate-name`,
    undefined,
    {
      params: {
        df_name: name,
        dt_id: id,
      },
    }
  );
}
