export interface LoginResponse {
  message: string;
  access_token: string;
  token_type: string;
  user: User;
}

export interface User {
  id: string;
  email: string;
  name: string;
  role: string;
  status: string;
  created_at: string;
  is_active: boolean;
  scopes: string[];
}

export interface OnBoardingStatusResponse {
  is_initialized: boolean;
  has_owner: boolean;
  requires_onboarding: boolean;
  version: string;
  status: string;
}

export interface RegisterOwnerRequest {
  name: string;
  email: string;
  password: string;
}

export interface ChangePasswordRequest {
  old_password: string;
  new_password: string;
}

export interface LicenseStatusResponse {
  status: string
  reason: string
  customer_id: string
  license_tier: string
  features: string[]
  days_remaining: number
  expiry_date: string
  last_checked: string
  max_users: number
  email: string
  version: string
  application_name: string
  validation_stats: ValidationStatsResponse
}

export interface ValidationStatsResponse {
  license_present: boolean
  encryption_key_present: boolean
  customer_id_present: boolean
  license_valid: boolean
  customer_id: string
  license_tier: string
  days_remaining: number
  features_count: number
  last_validation: string
  validation_reason: string
}