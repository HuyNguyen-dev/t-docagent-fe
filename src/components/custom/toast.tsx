"use client";

import { toast } from "react-toastify";
import { CheckCircle, CircleX, TriangleAlert, LucideIcon } from "lucide-react";

// Base toast configuration
const toastConfig = {
  position: "top-right" as const,
  autoClose: 2000,
  hideProgressBar: false,
  closeOnClick: true,
  pauseOnHover: true,
  draggable: true,
  progress: undefined,
};

// Base toast component
const baseToast = (message: string, Icon: LucideIcon, iconColor: string) => (
  <div className="flex items-center gap-2 max-w-xs">
    <Icon size={16} className={`w-5 h-5 shrink-0 ${iconColor}`} />
    <span className="flex-1 text-sm font-medium dark:text-gray-100">
      {message}
    </span>
  </div>
);

// Success toast
export function showSuccessToast(message: string) {
  toast.success(
    baseToast(message, CheckCircle, "text-green-500"),
    toastConfig
  );
}

// Error toast
export function showErrorToast(message: string) {
  toast.error(
    baseToast(message, CircleX, "text-red-500"),
    toastConfig
  );
}

// Warning toast
export function showWarningToast(message: string) {
  toast.warning(
    baseToast(message, TriangleAlert, "text-yellow-500"),
    toastConfig
  );
}

// Info toast
export function showInfoToast(message: string) {
  toast.info(
    baseToast(message, TriangleAlert, "text-blue-500"),
    toastConfig
  );
}

// Custom toast
export function showCustomToast(message: string, type: "success" | "error" | "warning" | "info" = "info") {
  switch (type) {
    case "success":
      showSuccessToast(message);
      break;
    case "error":
      showErrorToast(message);
      break;
    case "warning":
      showWarningToast(message);
      break;
    case "info":
    default:
      showInfoToast(message);
      break;
  }
}