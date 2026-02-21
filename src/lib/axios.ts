import { showErrorToast } from "@/components/custom/toast";
import axios, {
  AxiosRequestConfig,
  AxiosResponse,
  AxiosError,
  AxiosInstance,
  InternalAxiosRequestConfig,
} from "axios";

// Response structure - adjust according to your API's response format
export interface ApiResponse<T> {
  data: T;
  message?: string;
  success?: boolean;
  status?: "success" | "error";
}

// Error structure - adjust according to your API's error format
export interface ApiError {
  message?: string;
  detail?: string;
  errors?: Record<string, string[]>;
  status?: number;
}

// Enhancing the config type
export interface EnhancedAxiosRequestConfig extends AxiosRequestConfig {
  skipAuthHeader?: boolean;
  skipErrorToast?: boolean;
  token?: string;
}

// Create instance with base configuration
const createAxiosInstance = (baseURL?: string): AxiosInstance =>
  axios.create({
    baseURL: baseURL || process.env.NEXT_PUBLIC_API_BASE_URL,
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    timeout: 120000, // 2 minutes in milliseconds
  });

const axiosInstance: AxiosInstance = createAxiosInstance();

// Request interceptor for auth token and other modifications
axiosInstance.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const enhancedConfig = config as InternalAxiosRequestConfig &
      EnhancedAxiosRequestConfig;

    // Use token from config if provided
    if (enhancedConfig.token) {
      config.headers.Authorization = `Bearer ${enhancedConfig.token}`;
      return config;
    }

    // Add auth token from localStorage if in browser and not skipped
    if (!enhancedConfig.skipAuthHeader) {
      const token = localStorage.getItem("token");
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }

    return config;
  },
  (error: AxiosError) => {
    console.error("Request error:", error);
    return Promise.reject(error);
  }
);

// Response interceptor for error handling and response transforming
axiosInstance.interceptors.response.use(
  (response: AxiosResponse) => {
    return response;
  },
  (error: AxiosError<ApiError>) => {
    // Enhanced error logging
    const errorResponse = error.response;
    const errorData = errorResponse?.data;
    const status = errorResponse?.status;
    const enhancedConfig = error.config as InternalAxiosRequestConfig &
      EnhancedAxiosRequestConfig;
    // Handle different status codes with switch case
    if (status) {
      switch (status) {
        case 400:
          if (!enhancedConfig.skipErrorToast) {
            showErrorToast(errorData?.message || "Bad request");
          }
          break;
        case 401:
          if (!enhancedConfig.skipErrorToast) {
            showErrorToast(errorData?.detail || "Unauthorized");
          }

          if (enhancedConfig.token) break
          localStorage.removeItem("token");
          window.location.href = "/login";
          break;

        case 403:
          // Forbidden - User doesn't have permission
          showErrorToast(errorData?.detail || "Access forbidden");
          break;

        case 404:
          if (!enhancedConfig.skipErrorToast) {
            showErrorToast(errorData?.message || "Resource not found");
          }
          // Not found

          break;
        case 405:
          if (!enhancedConfig.skipErrorToast) {
            showErrorToast(errorData?.detail || "Method Not Allowed");
          }
          break;
        case 500:
          if (!enhancedConfig.skipErrorToast) {
            showErrorToast(errorData?.detail || "Server error occurred");
          }
          // Server errors

          break;

        default:
          // Handle other status codes
          console.error(`Unhandled error status: ${status}`);
          break;
      }
    }

    return Promise.reject(errorData);
  }
);

// Typed API interface
export const api = {
  // GET request
  get<T>(url: string, config?: EnhancedAxiosRequestConfig): Promise<T> {
    return axiosInstance
      .get<T, AxiosResponse<T>>(url, config)
      .then((res) => res.data);
  },

  // POST request
  post<T, D = unknown>(
    url: string,
    data?: D,
    config?: EnhancedAxiosRequestConfig
  ): Promise<T> {
    return axiosInstance
      .post<T, AxiosResponse<T>, D>(url, data, config)
      .then((res) => res.data);
  },

  // PUT request
  put<T, D = unknown>(
    url: string,
    data?: D,
    config?: EnhancedAxiosRequestConfig
  ): Promise<T> {
    return axiosInstance
      .put<T, AxiosResponse<T>, D>(url, data, config)
      .then((res) => res.data);
  },

  // DELETE request
  delete<T, D = unknown>(
    url: string,
    data?: D,
    config?: EnhancedAxiosRequestConfig
  ): Promise<T> {
    return axiosInstance
      .delete<T, AxiosResponse<T>, D>(url, { ...(config || {}), data })
      .then((res) => res.data);
  },

  // Request with explicit cancellation token
  withCancellation<T>(requestFn: (signal: AbortSignal) => Promise<T>): {
    request: () => Promise<T>;
    cancel: () => void;
  } {
    const controller = new AbortController();
    const signal = controller.signal;

    return {
      request: () => requestFn(signal),
      cancel: () => controller.abort(),
    };
  },
};

export { createAxiosInstance };
export default axiosInstance;
