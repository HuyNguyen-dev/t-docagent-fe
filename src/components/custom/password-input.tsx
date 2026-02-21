"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Eye, EyeOff } from "lucide-react";

export interface PasswordInputProps {
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  onFocus?: () => void;
  placeholder: string;
  isVisible: boolean;
  onToggleVisibility: () => void;
  error?: string;
  label?: string;
  required?: boolean;
  className?: string;
  rightElement?: React.ReactNode;
  readOnly?: boolean;
}

export function PasswordInput({
  value,
  onChange,
  onBlur,
  onFocus,
  placeholder,
  isVisible,
  onToggleVisibility,
  error,
  label,
  required,
  className = "",
  rightElement,
  readOnly = false,
}: PasswordInputProps) {
  return (
    <div className={`space-y-2 ${className}`}>
      {label && (
        <label className="text-sm font-medium flex items-center gap-1">
          {label}
          {required && <span className="text-red-500">*</span>}
        </label>
      )}
      <div className="relative flex gap-2 items-center">
        <div className="relative flex-1">
          <Input
            readOnly={readOnly}
            autoComplete="new-password"
            inputMode="text"
            type={isVisible ? "text" : "password"}
            placeholder={placeholder}
            value={value}
            onChange={e => onChange(e.target.value)}
            onBlur={onBlur}
            onFocus={onFocus}
            aria-invalid={!!error}
            className="pr-10"
          />
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="absolute right-2 top-1/2 -translate-y-1/2 h-auto py-1 hover:bg-transparent"
            onClick={onToggleVisibility}
          >
            {isVisible ? (
              <EyeOff className="h-4 w-4" />
            ) : (
              <Eye className="h-4 w-4" />
            )}
          </Button>
        </div>
        {rightElement}
      </div>
      {error && <p className="text-sm text-red-500">{error}</p>}
    </div>
  );
}
