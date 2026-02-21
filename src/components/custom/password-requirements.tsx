"use client";

import React from "react";
import { Check, CircleSmall } from "lucide-react";
import { cn } from "@/lib/utils";

export interface PasswordRequirement {
  id: string;
  text: string;
  isValid: boolean;
}

export interface PasswordRequirementsProps {
  password: string;
  className?: string;
  visible?: boolean;
}

export function PasswordRequirements({ password, className, visible = true }: PasswordRequirementsProps) {
  const requirements: PasswordRequirement[] = [
    {
      id: "req-length",
      text: "At least 8 characters",
      isValid: password.length >= 8,
    },
    {
      id: "req-uppercase",
      text: "One uppercase letter (A-Z)",
      isValid: /[A-Z]/.test(password),
    },
    {
      id: "req-lowercase",
      text: "One lowercase letter (a-z)",
      isValid: /[a-z]/.test(password),
    },
    {
      id: "req-number",
      text: "One number (0-9)",
      isValid: /\d/.test(password),
    },
    {
      id: "req-special",
      text: "One special character (!@#$%^&*()_+-=[]{};':\\|,.<>/?)",
      isValid: /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password),
    },
  ];

  // Hide when not visible or when password is empty
  if (!visible || !password || password.length === 0) {
    return null;
  }

  return (
    <div
      className={cn(
        "absolute left-0 right-0 z-10 mt-1 w-full rounded-md border border-gray-200 bg-white shadow-xl ring-1 ring-black/5",
        "animate-in fade-in-0 zoom-in-95 duration-150",
        className
      )}
    >
      <div className="p-3">
        <p className="mb-2 text-xs font-medium uppercase tracking-wide text-gray-500">Password must contain</p>
        <ul className="space-y-2">
          {requirements.map((req) => (
            <li
              key={req.id}
              id={req.id}
              className={cn(
                "flex items-center text-sm transition-colors duration-200",
                req.isValid ? "text-green-600" : "text-gray-600"
              )}
            >
              {req.isValid ? (
                <Check className="mr-2 h-4 w-4 flex-shrink-0 text-green-600" />
              ) : (
                <CircleSmall className="mr-2 h-4 w-4 flex-shrink-0 text-gray-400" />
              )}
              <span>{req.text}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

// Helper function to validate password requirements
export function validatePasswordRequirements(password: string): {
  isValid: boolean;
  failedRequirements: string[];
} {
  const requirements = [
    { key: "length", test: password.length >= 8, message: "Password must be at least 8 characters" },
    { key: "uppercase", test: /[A-Z]/.test(password), message: "Password must contain at least one uppercase letter" },
    { key: "lowercase", test: /[a-z]/.test(password), message: "Password must contain at least one lowercase letter" },
    { key: "number", test: /\d/.test(password), message: "Password must contain at least one number" },
    { key: "special", test: /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password), message: "Password must contain at least one special character" },
  ];

  const failedRequirements = requirements.filter((req) => !req.test).map((req) => req.message);

  return {
    isValid: failedRequirements.length === 0,
    failedRequirements,
  };
}
