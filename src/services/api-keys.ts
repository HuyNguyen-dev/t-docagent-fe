import { api, ApiResponse } from "@/lib/axios";
import { CreateTokenRequest, CreateTokenResponse, Scopes, TokenDataResponse } from "@/types/api-keys";
import { ApiResponseList } from "@/types/document-type";

export async function getScopes(): Promise<ApiResponse<Scopes[]>> {
  return api.get<ApiResponse<Scopes[]>>("scopes");
}

export async function createToken(
  request: CreateTokenRequest
): Promise<ApiResponse<CreateTokenResponse>> {
  return api.post<ApiResponse<CreateTokenResponse>>("tokens", request);
}

export async function getListTokens(
  page: number = 1,
  pageSize: number = 10
): Promise<ApiResponse<ApiResponseList<CreateTokenResponse[]>>> {
  return api.get<ApiResponse<ApiResponseList<CreateTokenResponse[]>>>(
    "tokens",
    {
      params: {
        page,
        page_size: pageSize,
      },
    }
  );
}

export async function deleteToken(
  tokenId: string
): Promise<ApiResponse<CreateTokenResponse>> {
  return api.delete<ApiResponse<CreateTokenResponse>>(`tokens/${tokenId}`);
}

export async function revokeToken(
  tokenId: string
): Promise<ApiResponse<CreateTokenResponse>> {
  return api.delete<ApiResponse<CreateTokenResponse>>(
    `tokens/${tokenId}/revoke`
  );
}

export async function getToken(
  tokenId: string
): Promise<ApiResponse<TokenDataResponse>> {
  return api.get<ApiResponse<TokenDataResponse>>(`tokens/${tokenId}`);
}
