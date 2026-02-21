"use client";

import { useMemo } from "react";

interface SimpleDateFormatterProps {
  value: string | Date;
  format?: "short" | "long";
}

export function SimpleDateFormatter({ value, format = "short" }: SimpleDateFormatterProps) {
  const formattedDate = useMemo(() => {
    try {
      const date = new Date(value);
      if (isNaN(date.getTime())) {
        return String(value);
      }

      if (format === "short") {
        // Always use DD/MM/YYYY format consistently
        return date.toLocaleDateString("en-GB", {
          day: "2-digit",
          month: "2-digit",
          year: "numeric"
        });
      } else {
        return date.toLocaleDateString("vi-VN", {
          day: "2-digit",
          month: "long",
          year: "numeric"
        });
      }
    } catch {
      return String(value);
    }
  }, [value, format]);

  return <span suppressHydrationWarning>{formattedDate}</span>;
} 