"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useRegisterOwner } from "@/app/login/hooks/use-auth";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { PasswordInput } from "@/components/custom/password-input";
import {
  PasswordRequirements,
  validatePasswordRequirements,
} from "@/components/custom/password-requirements";
import { useQueryClient } from "@tanstack/react-query";
import QUERY_KEY from "@/lib/tanstack-query/query-keys";

// Define form validation schema
const registerSchema = z
  .object({
    name: z.string().min(1, "Please enter your full name"),
    email: z.string().email("Please enter a valid email address"),
    password: z
      .string()
      .min(8, "Please enter a password")
      .refine(
        (password) => {
          const { isValid } = validatePasswordRequirements(password);
          return isValid;
        },
        {
          message: "Password does not meet all requirements",
        }
      ),
    confirm_password: z.string(),
  })
  .refine((data) => data.password === data.confirm_password, {
    message: "Passwords don't match",
    path: ["confirm_password"],
  });

type RegisterFormValues = z.infer<typeof registerSchema>;

export default function InitialSetupForm() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [isConfirmPasswordVisible, setIsConfirmPasswordVisible] =
    useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [isPasswordFocused, setIsPasswordFocused] = useState(false);
  const { registerOwnerMutate, isPending } = useRegisterOwner();

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    mode: "onChange",
    defaultValues: {
      name: "",
      email: "",
      password: "",
      confirm_password: "",
    },
  });

  const onSubmit = (data: RegisterFormValues) => {
    registerOwnerMutate(data)
      .then(async () => {
        await queryClient.invalidateQueries({
          queryKey: [QUERY_KEY.AUTH_ON_BOARDING_STATUS],
        });
        router.replace("/login");
      })
      .catch((error) => {
        console.error("Registration failed:", error);
      });
  };

  return (
    <div className="min-h-screen flex w-full">
      {/* Left side - Image */}
      <div className="hidden lg:flex lg:flex-1 relative bg-gradient-to-br from-gray-900 via-gray-800 to-black">
        <div className="absolute inset-0"></div>
        <div className="relative z-10 flex items-center justify-center w-full">
          <div className="text-center text-white">
            <h1 className="text-4xl font-bold mb-4">Welcome to DocAgent</h1>
            <p className="text-xl opacity-90">
              Initialize your DocAgent Studio system
            </p>
          </div>
        </div>
      </div>

      {/* Right side - Registration Form */}
      <div className="flex-1 flex items-center justify-center px-4 sm:px-6 lg:px-8 bg-white min-h-screen">
        <div className="w-full max-w-md space-y-8">
          <div className="text-center">
            <h2 className="text-3xl font-bold tracking-tight text-gray-900">
              System Setup
            </h2>
            <p className="mt-2 text-sm text-gray-600">
              Create the first owner account to get started
            </p>
          </div>

          <form className="mt-8 space-y-6" onSubmit={handleSubmit(onSubmit)}>
            <div className="space-y-4">
              <div className="flex flex-col gap-2">
                <Label
                  htmlFor="name"
                  className="text-sm font-medium text-gray-700">
                  Full Name
                </Label>
                <Controller
                  name="name"
                  control={control}
                  render={({ field, fieldState }) => (
                    <>
                      {" "}
                      <Input
                        id="name"
                        autoComplete="name"
                        aria-invalid={!!fieldState.error}
                        aria-describedby={
                          fieldState.error ? "name-error" : undefined
                        }
                        placeholder="Enter your full name"
                        {...field}
                      />
                      {fieldState.error && (
                        <span id="name-error" className="text-sm text-red-500">
                          {fieldState.error.message}
                        </span>
                      )}
                    </>
                  )}
                />
              </div>

              <div className="flex flex-col gap-2">
                <Label
                  htmlFor="email"
                  className="text-sm font-medium text-gray-700">
                  Email address
                </Label>
                <Controller
                  name="email"
                  control={control}
                  render={({ field, fieldState }) => (
                    <>
                      <Input
                        id="email"
                        autoComplete="email"
                        aria-invalid={!!fieldState.error}
                        aria-describedby={
                          fieldState.error ? "email-error" : undefined
                        }
                        placeholder="Enter your email"
                        {...field}
                      />
                      {fieldState.error && (
                        <span id="email-error" className="text-sm text-red-500">
                          {fieldState.error.message}
                        </span>
                      )}
                    </>
                  )}
                />
              </div>

              <div className="flex flex-col gap-2">
                <Label
                  htmlFor="password"
                  className="text-sm font-medium text-gray-700">
                  Password
                </Label>
                <Controller
                  name="password"
                  control={control}
                  render={({ field }) => (
                    <div className="relative">
                      <PasswordInput
                        placeholder="Enter your password"
                        isVisible={isPasswordVisible}
                        onToggleVisibility={() =>
                          setIsPasswordVisible(!isPasswordVisible)
                        }
                        value={field.value || ""}
                        onChange={(value) => {
                          field.onChange(value);
                          setCurrentPassword(value);
                        }}
                        onFocus={() => setIsPasswordFocused(true)}
                        onBlur={() => setIsPasswordFocused(false)}
                        error={errors.password?.message}
                      />
                      <PasswordRequirements
                        password={currentPassword}
                        visible={
                          isPasswordFocused && currentPassword.length > 0
                        }
                      />
                    </div>
                  )}
                />
              </div>

              <div className="flex flex-col gap-2">
                <Label
                  htmlFor="confirm_password"
                  className="text-sm font-medium text-gray-700">
                  Confirm Password
                </Label>
                <Controller
                  name="confirm_password"
                  control={control}
                  render={({ field }) => (
                    <PasswordInput
                      placeholder="Confirm your password"
                      isVisible={isConfirmPasswordVisible}
                      onToggleVisibility={() =>
                        setIsConfirmPasswordVisible(!isConfirmPasswordVisible)
                      }
                      value={field.value || ""}
                      onChange={field.onChange}
                      onBlur={field.onBlur}
                      error={errors.confirm_password?.message}
                    />
                  )}
                />
              </div>
            </div>

            <Button
              type="submit"
              variant="default"
              className="w-full"
              disabled={isPending}
              loading={isPending}>
              Create Owner Account
            </Button>

            <div className="text-center">
              <p className="text-xs text-gray-500">
                This will be the first owner account for your DocAgent
                system.
              </p>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
