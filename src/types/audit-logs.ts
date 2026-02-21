import { MetadataResponse } from "./document-format";

export interface ItemAuditLogsResponse {
  id: string
  request_id: string
  user_id: string
  token_id: string
  auth_type: string
  endpoint: string
  method: string
  path_params: string
  query_params: string
  status_code: number
  response_size: number
  processing_time_ms: number
  ip_address: string
  user_agent: string
  referer: string
  scopes_used: string[]
  risk_level: string
  is_suspicious: boolean
  error_code: string
  error_message: string
  timestamp: string
}

export interface CreateAuditLogsRequest {
  email: string;
  name: string;
  role: string;
  message: string;
}

export interface ListAuditLogsResponse {
  items: ItemAuditLogsResponse[];
  metadata: MetadataResponse;
}