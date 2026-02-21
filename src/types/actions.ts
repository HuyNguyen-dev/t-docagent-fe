export interface ActionItem {
  id: string;
  name: string;
  description?: string;
}

export interface ActionServiceListResponse {
  id: string;
  name: string;
  description: string;
  version: string;
  status: boolean;
  tools: ActionItem[];
  action_selected?: string[];
  total_tools: number;
  transport: "streamable_http" | "stdio";
}

// For StreamableHttp transport
export interface MCPServerAdvancedConfigsHttp {
  url: string;
  headers: Record<string, string>;
  timeout: number;
  sse_read_timeout: number;
  session_kwargs: Record<string, string>;
}

// For Stdio transport
export interface MCPServerAdvancedConfigsStdio {
  command: string;
  args: string[];
  env: Record<string, string>;
  session_kwargs?: Record<string, string>;
  encoding: string;
  file_uri?: string; // Optional file URI for uploaded Python file
}

export interface MCPServerConfigRequest {
  id?: string;
  name: string;
  description: string;
  transport: "streamable_http" | "stdio";
  version: string;
  advanced_configs: MCPServerAdvancedConfigsHttp | MCPServerAdvancedConfigsStdio;
}
