"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Link from "next/link";
import { useAuth } from "./hooks/use-auth";
import LoginGuard from "@/components/auth/login-guard";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { PasswordInput } from "@/components/custom/password-input";

// Define form validation schema
const loginSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

type LoginFormValues = z.infer<typeof loginSchema>;

function LoginForm() {
  const router = useRouter();
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const { loginMutate, isPending } = useAuth();

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = (data: LoginFormValues) => {
    loginMutate({ email: data.email, password: data.password })
      .then(() => {
        router.replace("/home");
      })
      .catch((error) => {
        console.error("Login failed:", error);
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
              Sign in to access your DocAgent Studio Home
            </p>
          </div>
        </div>
      </div>

      {/* Right side - Login Form */}
      <div className="flex-1 flex items-center justify-center px-4 sm:px-6 lg:px-8 bg-white min-h-screen">
        <div className="w-full max-w-md space-y-8">
          <div className="text-center">
            <h2 className="text-3xl font-bold tracking-tight text-gray-900">
              Welcome back
            </h2>
            <p className="mt-2 text-sm text-gray-600">
              Please sign in to your account
            </p>
          </div>

          <form className="mt-8 space-y-6" onSubmit={handleSubmit(onSubmit)}>
            <div className="space-y-4">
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
                        {...field}
                        aria-invalid={!!fieldState.error}
                        aria-describedby={
                          fieldState.error ? "email-error" : undefined
                        }
                        placeholder="Enter your email"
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
                    <PasswordInput
                      placeholder="Enter your password"
                      isVisible={isPasswordVisible}
                      onToggleVisibility={() =>
                        setIsPasswordVisible(!isPasswordVisible)
                      }
                      value={field.value || ""}
                      onChange={field.onChange}
                      error={errors.password?.message}
                    />
                  )}
                />
              </div>
            </div>

            <div className="flex items-center justify-end">
              <Link
                href="#"
                className="text-sm text-primary hover:text-primary/80">
                Forgot your password?
              </Link>
            </div>
            <Button
              type="submit"
              variant="default"
              className="w-full"
              disabled={isPending}
              loading={isPending}>
              Sign in
            </Button>

            <div className="text-center">
              <span className="text-sm text-gray-600">
                Don&apos;t have an account?{" "}
                <Link
                  href="#"
                  className="font-medium text-primary hover:text-primary/80">
                  Sign up
                </Link>
              </span>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <LoginGuard>
      <LoginForm />
    </LoginGuard>
  );
}
