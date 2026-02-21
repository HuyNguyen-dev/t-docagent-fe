import { Badge } from "@/components/ui/badge";

// HTTP Status Types
export type HttpStatus =
  | "200"
  | "201"
  | "202"
  | "204" // 2xx Success
  | "400"
  | "401"
  | "403"
  | "404"
  | "408"
  | "409"
  | "405"
  | "422"
  | "429" // 4xx Client Error
  | "500"
  | "502"
  | "503"
  | "504"; // 5xx Server Error

// Risk Level Types
export type RiskLevel = "low" | "medium" | "high" | "critical";

// General Status Types
export type GeneralStatus =
  | "pending"
  | "active"
  | "inactive"
  | "suspended"
  | "expired"
  | "valid"
  | "invalid"
  | "POST"
  | "PUT"
  | "GET"
  | "PATCH"
  | "DELETE";

export type Status = HttpStatus | RiskLevel | GeneralStatus;

export interface StatusBadgeProps {
  status: Status;
  className?: string;
}

// Color scheme constants for better maintainability
const COLOR_SCHEMES = {
  green:
    "bg-green-100 text-green-800 border-green-200 dark:bg-green-900/20 dark:text-green-300 dark:border-green-700/50",
  orange:
    "bg-orange-100 text-orange-800 border-orange-200 dark:bg-orange-900/20 dark:text-orange-300 dark:border-orange-700/50",
  red: "bg-red-100 text-red-800 border-red-200 dark:bg-red-900/20 dark:text-red-300 dark:border-red-700/50",
  yellow:
    "bg-yellow-100 text-yellow-800 border-yellow-200 dark:bg-yellow-900/20 dark:text-yellow-300 dark:border-yellow-700/50",
  blue: "bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-900/20 dark:text-blue-300 dark:border-blue-700/50",
  gray: "bg-gray-100 text-gray-800 border-gray-200 dark:bg-gray-800/20 dark:text-gray-300 dark:border-gray-600/50",
} as const;

// Status configuration map for O(1) lookup
const STATUS_CONFIG = {
  // 2xx Success - Green
  "200": { label: "200", color: COLOR_SCHEMES.green },
  "201": { label: "201", color: COLOR_SCHEMES.green },
  "202": { label: "202", color: COLOR_SCHEMES.green },
  "204": { label: "204", color: COLOR_SCHEMES.green },

  // 4xx Client Error - Orange
  "400": { label: "400", color: COLOR_SCHEMES.orange },
  "401": { label: "401", color: COLOR_SCHEMES.orange },
  "403": { label: "403", color: COLOR_SCHEMES.orange },
  "404": { label: "404", color: COLOR_SCHEMES.orange },
  "408": { label: "408", color: COLOR_SCHEMES.orange },
  "409": { label: "409", color: COLOR_SCHEMES.orange },
  "405": { label: "405", color: COLOR_SCHEMES.orange },
  "422": { label: "422", color: COLOR_SCHEMES.orange },
  "429": { label: "429", color: COLOR_SCHEMES.orange },

  // 5xx Server Error - Red
  "500": { label: "500", color: COLOR_SCHEMES.red },
  "502": { label: "502", color: COLOR_SCHEMES.red },
  "503": { label: "503", color: COLOR_SCHEMES.red },
  "504": { label: "504", color: COLOR_SCHEMES.red },

  // Risk Levels
  low: { label: "Low", color: COLOR_SCHEMES.green },
  medium: { label: "Medium", color: COLOR_SCHEMES.yellow },
  high: { label: "High", color: COLOR_SCHEMES.orange },
  critical: { label: "Critical", color: COLOR_SCHEMES.red },

  // General Status
  pending: { label: "Pending", color: COLOR_SCHEMES.gray },
  active: { label: "Active", color: COLOR_SCHEMES.green },
  inactive: { label: "Inactive", color: COLOR_SCHEMES.gray },
  suspended: { label: "Suspended", color: COLOR_SCHEMES.yellow },
  expired: { label: "Expired", color: COLOR_SCHEMES.red },
  valid: { label: "Valid", color: COLOR_SCHEMES.green },
  invalid: { label: "Invalid", color: COLOR_SCHEMES.red },

  // HTTP Methods
  GET: { label: "GET", color: COLOR_SCHEMES.blue },
  POST: { label: "POST", color: COLOR_SCHEMES.green },
  PUT: { label: "PUT", color: COLOR_SCHEMES.yellow },
  PATCH: { label: "PATCH", color: COLOR_SCHEMES.yellow },
  DELETE: { label: "DELETE", color: COLOR_SCHEMES.red },
} as const;

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const config = STATUS_CONFIG[status];

  if (!config) {
    console.warn(`Unknown status: ${status}`);
    return (
      <Badge className={`${COLOR_SCHEMES.gray} ${className}`}>{status}</Badge>
    );
  }

  return (
    <Badge className={`${config.color} ${className}`}>{config.label}</Badge>
  );
}
