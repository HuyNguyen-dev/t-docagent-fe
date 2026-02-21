export interface Scopes {
  id: string;
  description: string;
  icon: string;
  scopes: Scope[];
}

export interface Scope {
  id: string;
  title: string;
  description: string;
  type: string;
}

export interface CreateTokenRequest {
  name: string;
  expires_in?: number;
  description?: string;
  scopes: string[];
}

export interface CreateTokenResponse {
  id: string;
  name: string;
  description: string;
  scopes: string[];
  created_at: string;
  expires_at: string;
  last_used_at: string;
  is_active: boolean;
  token: string;
}

export interface TokenDataResponse {
  id: string;
  name: string;
  description: string;
  scopes: string[];
  created_at: string;
  expires_at: string;
  last_used_at: string;
  is_active: boolean;
  recent_usage: RecentUsageResponse[];
}

export interface RecentUsageResponse {
  endpoint: string;
  method: string;
  timestamp: string;
  status_code: number;
  ip_address: string;
}
