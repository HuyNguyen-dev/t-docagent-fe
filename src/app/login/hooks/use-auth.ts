import { showErrorToast, showSuccessToast } from "@/components/custom/toast";
import { ApiError, ApiResponse } from "@/lib/axios";
import QUERY_KEY from "@/lib/tanstack-query/query-keys";
import {
  changePassword,
  login,
  onBoardingStatus,
  registerOwner,
  setInfoUser,
  setToken,
} from "@/services/auth";
import {
  ChangePasswordRequest,
  LoginResponse,
  OnBoardingStatusResponse,
  RegisterOwnerRequest,
} from "@/types/auth";
import { useMutation, useQuery } from "@tanstack/react-query";
import { AxiosError } from "axios";

export function useAuth() {
  const { mutateAsync: loginMutate, isPending } = useMutation<
    ApiResponse<LoginResponse>,
    AxiosError,
    { email: string; password: string }
  >({
    mutationKey: [QUERY_KEY.AUTH_LOGIN],
    mutationFn: ({ email, password }: { email: string; password: string }) =>
      login(email, password),
    onSuccess: ({ data }) => {
      // Ensure token is set immediately
      setToken(data.access_token);
      setInfoUser(data.user);
    },
    onError: (error) => {
      // Don't clear existing token on login error
      // Just log the error
      console.error("Login error:", error);
    },
  });

  return {
    loginMutate,
    isPending,
  };
}

export function useOnBoardingStatus() {
  const { data, isLoading } = useQuery<
    ApiResponse<OnBoardingStatusResponse>,
    AxiosError
  >({
    queryKey: [QUERY_KEY.AUTH_ON_BOARDING_STATUS],
    queryFn: async () => {
      const response = await onBoardingStatus();
      return response;
    },
  });
  return {
    data,
    isLoading,
    hasOwner: data?.data?.has_owner,
    requiresOnboarding: data?.data?.requires_onboarding,
    isInitialized: data?.data?.is_initialized,
  };
}

export function useRegisterOwner() {
  const { mutateAsync: registerOwnerMutate, isPending } = useMutation<
    ApiResponse<void>,
    AxiosError<ApiError>,
    RegisterOwnerRequest
  >({
    mutationKey: [QUERY_KEY.AUTH_REGISTER_OWNER],
    mutationFn: (data: RegisterOwnerRequest) => registerOwner(data),
    onSuccess: ({ message }: ApiResponse<void>) => {
      showSuccessToast(message ?? "Owner registered successfully");
    },
    onError: ({ detail }: ApiError) => {
      showErrorToast(detail ?? "Register owner error");
    },
  });

  return {
    registerOwnerMutate,
    isPending,
  };
}

export function useChangePassword() {
  const {
    mutateAsync: changePasswordMutate,
    isPending: isPendingChangePassword,
  } = useMutation<
    ApiResponse<void>,
    AxiosError<ApiError>,
    ChangePasswordRequest
  >({
    mutationFn: (data: ChangePasswordRequest) => changePassword(data),
    onSuccess: ({ message }: ApiResponse<void>) => {
      showSuccessToast(message ?? "Password changed successfully");
    },
  });
  return {
    changePasswordMutate,
    isPendingChangePassword,
  };
}
