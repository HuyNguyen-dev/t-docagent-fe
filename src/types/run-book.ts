export interface ListVersionRBResponse {
  agent_default: boolean;
  name: string;
  version: string;
  created_at: string;
}
export interface DeleteVersionRBRequest {
  name: string;
  version: string;
  created_at: string;
}

export interface DefaultVersionRequest {
  name: string;
  version: string;
}

export interface createVersionRBRequest {
  name: string;
  prompt: string;
  created_at: string;
}
export interface EditVersionRBRequest {
  version: string;
  content: string;
}

export interface EditVersionRBResponse {
  name: string;
}

export interface DetailVersionRBResponse {
  name: string;
  version: string;
  prompt: string;
  type: string;
  labels: [];
  tags: [];
  id: string;
  created_at: string;
  last_updated: string;
}

export interface ListTemplateRBResponse {
  name: string;
  version: string;
  prompt: string;
  type: string;
  labels: [];
  tags: [];
  id: string;
  created_at: string;
  last_updated: string;
}
