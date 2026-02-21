import { api, ApiResponse } from "@/lib/axios";
import { ChangePasswordRequest, LicenseStatusResponse, LoginResponse, OnBoardingStatusResponse, RegisterOwnerRequest, User } from "@/types/auth";

// Token management functions
export const getToken = (): string | null => {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("token");
};

export const setToken = (token: string): void => {
  if (typeof window !== "undefined") {
    if (token && token.trim()) {
      localStorage.setItem("token", token);
    } else {
      localStorage.removeItem("token");
    }
  }
};

export const setInfoUser = (user: User): void => {
  if (typeof window !== "undefined") {
    if (user) {
      localStorage.setItem("info_user", JSON.stringify(user));
    } else {
      localStorage.removeItem("info_user");
    }
  }
};

export const getInfoUser = (): User | null => {
  if (typeof window !== "undefined") {
    const infoUser = localStorage.getItem("info_user");
    return infoUser ? JSON.parse(infoUser) : null;
  }
  return null;
};

export const removeInfoUser = (): void => {
  if (typeof window !== "undefined") {
    localStorage.removeItem("info_user");
  }
};

export const removeToken = (): void => {
  localStorage.removeItem("token");
};

export const isAuthenticated = (): boolean => {
  return !!getToken();
};

export const logout = (): void => {
  removeToken();
  removeInfoUser();
  if (typeof window !== "undefined") {
    window.location.href = "/login";
  }
};

export function login(
  email: string,
  password: string
): Promise<ApiResponse<LoginResponse>> {
  const formData = new URLSearchParams();
  formData.append("username", email);
  formData.append("password", password);

  return api.post<ApiResponse<LoginResponse>>(`auth/login`, formData, {
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
  });
}

export function onBoardingStatus(): Promise<
  ApiResponse<OnBoardingStatusResponse>
> {
  return api.get<ApiResponse<OnBoardingStatusResponse>>("onboarding/status");
}

export function registerOwner(
  data: RegisterOwnerRequest
): Promise<ApiResponse<void>> {
  return api.post<ApiResponse<void>>(
    "onboarding/initialize-owner",
    {
      email: data.email,
      name: data.name,
      password: data.password,
    },
    {
      skipErrorToast: true,
    }
  );
}

export function changePassword(
  data: ChangePasswordRequest
): Promise<ApiResponse<void>> {
  return api.put<ApiResponse<void>>("users/update/password", data);
}

export function getLicenseStatus(
): Promise<ApiResponse<LicenseStatusResponse>> {
  return api.get<ApiResponse<LicenseStatusResponse>>("license/status");
}