"use client";

import { useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogClose,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { PasswordInput } from "@/components/custom/password-input";
import {
  PasswordRequirement,
  PasswordRequirementsProps,
  validatePasswordRequirements,
} from "@/components/custom/password-requirements";
import { ChangePasswordRequest } from "@/types/auth";
import { useChangePassword } from "@/app/login/hooks/use-auth";
import { cn } from "@/lib/utils";
import { Check, CircleSmall } from "lucide-react";

// Define form validation schema
const changePasswordSchema = z
  .object({
    old_password: z.string().min(1, "Please enter your current password"),
    new_password: z
      .string()
      .min(8, "Please enter a password with at least 8 characters")
      .refine(
        (password) => {
          const { isValid } = validatePasswordRequirements(password);
          return isValid;
        },
        {
          message: "Password does not meet all requirements",
        }
      ),
    confirm_password: z.string().min(1, "Please enter your confirm password"),
  })
  .refine((data) => data.new_password === data.confirm_password, {
    message: "Passwords don't match",
    path: ["confirm_password"],
  });

type ChangePasswordFormData = z.infer<typeof changePasswordSchema>;

export interface DialogChangePasswordProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function DialogChangePassword({
  open,
  onOpenChange,
}: DialogChangePasswordProps) {
  const [isOldPasswordVisible, setIsOldPasswordVisible] = useState(false);
  const [isNewPasswordVisible, setIsNewPasswordVisible] = useState(false);
  const [isConfirmPasswordVisible, setIsConfirmPasswordVisible] =
    useState(false);
  const [currentNewPassword, setCurrentNewPassword] = useState("");
  const { changePasswordMutate, isPendingChangePassword } = useChangePassword();

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ChangePasswordFormData>({
    resolver: zodResolver(changePasswordSchema),
    mode: "onChange",
    defaultValues: {
      old_password: "",
      new_password: "",
      confirm_password: "",
    },
  });

  const onSubmit = (data: ChangePasswordFormData) => {
    const request: ChangePasswordRequest = {
      old_password: data.old_password,
      new_password: data.new_password,
    };
    changePasswordMutate(request).then(() => {
      handleClose();
      onOpenChange(false);
    });
  };

  const handleClose = () => {
    reset();
    setCurrentNewPassword("");
    setIsOldPasswordVisible(false);
    setIsNewPasswordVisible(false);
    setIsConfirmPasswordVisible(false);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent
        className="sm:max-w-md max-h-[90vh] overflow-y-auto"
        onInteractOutside={(e) => e.preventDefault()}>
        <DialogHeader>
          <DialogTitle>Change Password</DialogTitle>
          <DialogDescription>
            Enter your current password and choose a new password.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Controller
              name="old_password"
              control={control}
              render={({ field }) => (
                <PasswordInput
                  label="Current Password"
                  placeholder="Enter your current password"
                  isVisible={isOldPasswordVisible}
                  onToggleVisibility={() =>
                    setIsOldPasswordVisible(!isOldPasswordVisible)
                  }
                  value={field.value || ""}
                  onChange={field.onChange}
                  error={errors.old_password?.message}
                  required
                />
              )}
            />
          </div>

          <div className="space-y-2">
            <Controller
              name="new_password"
              control={control}
              render={({ field }) => (
                <PasswordInput
                  label="New Password"
                  placeholder="Enter your new password"
                  isVisible={isNewPasswordVisible}
                  onToggleVisibility={() =>
                    setIsNewPasswordVisible(!isNewPasswordVisible)
                  }
                  value={field.value || ""}
                  onChange={(value) => {
                    field.onChange(value);
                    setCurrentNewPassword(value);
                  }}
                  error={errors.new_password?.message}
                  required
                />
              )}
            />
          </div>

          <div className="space-y-2">
            <Controller
              name="confirm_password"
              control={control}
              render={({ field }) => (
                <PasswordInput
                  label="Confirm New Password"
                  placeholder="Confirm your new password"
                  isVisible={isConfirmPasswordVisible}
                  onToggleVisibility={() =>
                    setIsConfirmPasswordVisible(!isConfirmPasswordVisible)
                  }
                  value={field.value || ""}
                  onChange={field.onChange}
                  error={errors.confirm_password?.message}
                  required
                />
              )}
            />
          </div>
          <PasswordRequirements password={currentNewPassword} />
          <DialogFooter className="gap-2">
            <DialogClose asChild>
              <Button
                type="button"
                variant="outline"
                onClick={handleClose}
                disabled={isPendingChangePassword}>
                Cancel
              </Button>
            </DialogClose>
            <Button
              type="submit"
              disabled={isPendingChangePassword}
              loading={isPendingChangePassword}>
              Change Password
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function PasswordRequirements({ password }: PasswordRequirementsProps) {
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

  return (
    <div
      className={cn(
        "w-full rounded-md bg-white ring-1 ring-black/5",
        "animate-in fade-in-0 zoom-in-95 duration-150"
      )}>
      <div className="p-3">
        <p className="mb-2 text-xs font-medium uppercase tracking-wide text-gray-500">
          Password must contain:
        </p>
        <ul className="space-y-2 ml-2">
          {requirements.map((req) => (
            <li
              key={req.id}
              id={req.id}
              className={cn(
                "flex items-center text-sm transition-colors duration-200",
                req.isValid ? "text-green-600" : "text-gray-600"
              )}>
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
