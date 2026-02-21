import { api, ApiResponse } from "@/lib/axios";
import {} from "@/types/actions";
import { LlmConfigResponse, TestLlmConfigRequest, UpdateLlmConfigRequest } from "@/types/settings";

export async function getLlmConfig(): Promise<ApiResponse<LlmConfigResponse>> {
  return api.get<ApiResponse<LlmConfigResponse>>("llm-configurations",);
}

export async function getLlmConfigAzure(): Promise<ApiResponse<string[]>> {
  return api.get<ApiResponse<string[]>>("llm-configurations/azure-names",);
}

export async function updateLlmConfig(
  data: UpdateLlmConfigRequest
): Promise<ApiResponse<LlmConfigResponse>> {
  return api.put<ApiResponse<LlmConfigResponse>>("llm-configurations", data);
}

export async function testLlmConfig(
  data: TestLlmConfigRequest
): Promise<ApiResponse<LlmConfigResponse>> {
  return api.post<ApiResponse<LlmConfigResponse>>(
    "llm-configurations/test",
    data,
  );
}

export async function updateLlmConfigKnowledgeBase(
  data: UpdateLlmConfigRequest
): Promise<ApiResponse<LlmConfigResponse>> {
  return api.post<ApiResponse<LlmConfigResponse>>("knowledge-base/config/set", data);
}

