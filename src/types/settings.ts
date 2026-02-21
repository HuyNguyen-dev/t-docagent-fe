export interface BaseModelConfig {
  provider: string;
  name: string;
  api_key: string;
  deployment_name: string;
  base_url: string;
  api_version: string;
}

export interface AzureOpenai {
  api_key: string;
  deployment_name: string;
  base_url: string;
  api_version?: string;
  name: string;
}

export interface Langsmith {
  name: string;
  is_tracing: boolean;
  api_key: string;
}

export interface UpdateLlmConfigRequest {
  openai_api_key?: string;
  google_api_key?: string;
  azure_openai?: AzureOpenai[];
  schema_discovery?: BaseModelConfig;
  extraction?: BaseModelConfig;
  rerank?: BaseModelConfig;
  embedding?: BaseModelConfig;
  langsmith?: Langsmith;
}

export interface LlmConfigResponse {
  openai_api_key: string;
  google_api_key: string;
  azure_openai: AzureOpenai[];
  schema_discovery: BaseModelConfig;
  extraction: BaseModelConfig;
  rerank: BaseModelConfig;
  embedding: BaseModelConfig;
  langsmith: Langsmith;
}

export interface TestLlmConfigRequest {
  openai_api_key?: string;
  google_api_key?: string;
  azure_openai?: AzureOpenai;
  schema_discovery?: BaseModelConfig;
  extraction?: BaseModelConfig;
}