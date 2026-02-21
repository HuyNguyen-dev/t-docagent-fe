import { api, ApiResponse } from "@/lib/axios";
import { MyFlexibleType, TestExtractionRequest } from "@/types/test-extraction";

export async function testExtraction(
  request: TestExtractionRequest
): Promise<ApiResponse<MyFlexibleType | null>> {
  const formData = new FormData();
  formData.append("dt_id", request.dt_id);
  formData.append("df_id", request.df_id);
  formData.append("file", request.file);
  return api.post<ApiResponse<MyFlexibleType | null>>(
    "document-intelligence/extract-content",
    formData,
    {
      headers: {
        "Content-Type": "multipart/form-data",
      },
      skipAuthHeader: true,
      token: request.token,
    }
  );
}
