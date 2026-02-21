export interface ItemRoleResponse {
  id: string;
  name: string;
  description: string;
  icon: string;
  scopes: string[];
  created_at: string;
  is_system_role: boolean;
}

export interface CreateRoleRequest {
  name: string;
  description: string;
  icon?: string;
  scopes: string[];
}

export interface UpdateRoleRequest {
  scopes: string[];
}