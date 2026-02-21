import { MetadataResponse } from "./document-format";

export interface ItemUserResponse {
  id: string;
  email: string;
  name: string;
  role: string;
  status: string;
  is_active?: boolean;
  last_seen_at?: string;
  created_at?: string;
  scopes?: string[];
  is_owner?: boolean;
}

export interface CreateUserRequest {
  email: string;
  name: string;
  role: string;
  message: string;
}

export interface ListUserResponse {
  items: ItemUserResponse[];
  metadata: MetadataResponse;
}