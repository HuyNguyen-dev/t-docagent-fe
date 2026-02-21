import {
  DATE_FORMAT,
  DATE_TIME_FORMAT,
  DATE_TIME_TIMEZONE_FORMAT,
  FULL_DATE,
  TIMEZONE_FORMAT_ADDRESS,
} from "@/constants";
import dayjs from "@/utils/dayjs";

export const userTimeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;

export const isoInVietnamTZ = dayjs()
  .tz(TIMEZONE_FORMAT_ADDRESS)
  .format(DATE_TIME_TIMEZONE_FORMAT);

export const formatDateTime = (date: string) => {
  return dayjs(date, DATE_FORMAT, true).format(DATE_TIME_FORMAT);
};
export const formatDate = (date: string | Date, format: string) => {
  return dayjs(date).format(format);
};

export const formatDateWithTimeZone = (date: string | Date, format?: string) => {
  return dayjs(date).tz(userTimeZone).format(format);
};

// Format relative time helper
export const formatRelativeTime = (dateString: string) => {
  const date = dayjs(dateString);
  if (!date.isValid()) return "Invalid Date";
  return date.fromNow();
};

export const isValidDateTime = (value: string | Date): boolean => {
  const date = new Date(value);
  return !isNaN(date.getTime());
};
export function formatFullDate(dateString: string) {
  return dayjs(dateString).format(FULL_DATE);
}
export function formatDateToReadable(isoString: string): string {
  if (!isoString) return "Invalid date";
  
  const date = new Date(isoString);
  
  // Check if the date is valid
  if (isNaN(date.getTime())) {
    return "Invalid date";
  }

  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZone: userTimeZone,
  }).format(date);
}
