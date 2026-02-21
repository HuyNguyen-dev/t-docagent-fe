"use client";

import { useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import ScopeSelection from "../../components/scope-selection";
import { Textarea } from "@/components/ui/textarea";
import { useCreateToken } from "../hooks/use-api-keys";
import { CreateTokenResponse } from "@/types/api-keys";
import { ApiResponse } from "@/lib/axios";
import { Badge } from "@/components/ui/badge";
import { decryptApiKey } from "@/utils/crypto";

// Form validation schema
const formSchema = z.object({
  tokenName: z
    .string()
    .min(1, "Token name is required")
    .max(50, "Token name cannot exceed 50 characters"),
  expirationDays: z.string().min(1, "Expiration is required"),
  description: z
    .string()
    .max(200, "Description cannot exceed 200 characters")
    .optional(),
  selectedScopes: z.array(z.string()),
});

type FormData = z.infer<typeof formSchema>;

interface DialogCreateTokenProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function DialogCreateToken({
  open,
  onOpenChange,
}: DialogCreateTokenProps) {
  const [isCreating, setIsCreating] = useState(false);
  const [newToken, setNewToken] = useState<string | null>(null);
  const [createdMeta, setCreatedMeta] = useState<{
    name: string;
    scopes: string[];
  } | null>(null);
  const [isTokenVisible, setIsTokenVisible] = useState(false);
  const { createTokenMutate, isPendingCreateToken } = useCreateToken();

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      tokenName: "",
      expirationDays: "7",
      description: "",
      selectedScopes: [],
    },
    mode: "onChange",
  });

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = form;

  const onSubmit = async (data: FormData) => {
    setIsCreating(true);
    createTokenMutate({
      name: data.tokenName,
      expires_in:
        data.expirationDays === "0" ? undefined : parseInt(data.expirationDays),
      description: data.description,
      scopes: data.selectedScopes,
    }).then((resp: ApiResponse<CreateTokenResponse>) => {
      setNewToken(resp.data.token ? decryptApiKey(resp.data.token) : "");
      setCreatedMeta({ name: resp.data.name, scopes: resp.data.scopes });
      setIsTokenVisible(false);
      setIsCreating(false);
    });
  };

  const handleClose = () => {
    if (!isCreating) {
      reset();
      setNewToken(null);
      setCreatedMeta(null);
      setIsTokenVisible(false);
      onOpenChange(false);
    }
  };

  const handleCopyToken = async () => {
    try {
      if (
        typeof navigator !== "undefined" &&
        navigator.clipboard &&
        typeof navigator.clipboard.writeText === "function"
      ) {
        await navigator.clipboard.writeText(newToken ?? "");
      } else if (
        typeof window !== "undefined" &&
        typeof document !== "undefined"
      ) {
        const textarea = document.createElement("textarea");
        textarea.value = newToken ?? "";
        textarea.setAttribute("readonly", "");
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        textarea.style.pointerEvents = "none";
        document.body.appendChild(textarea);
        textarea.focus();
        textarea.select();
        textarea.setSelectionRange(0, textarea.value.length);
        document.execCommand("copy");
        document.body.removeChild(textarea);
      } else {
        throw new Error("Clipboard API is not available in this environment");
      }
    } catch (error) {
      console.error("Failed to copy to clipboard:", error);
    }
  };
  const maskPassword = (inputString: string) => {
    return inputString ? inputString.replace(/./g, "•") : "•".repeat(24);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent
        className={`max-h-[90vh] overflow-y-auto overflow-x-hidden flex flex-col scrollbar-gutter-stable ${
          !newToken ? "sm:max-w-4xl" : "sm:max-w-3xl"
        }`}>
        <DialogHeader>
          <DialogTitle>
            {!newToken
              ? "Create New Access API Key"
              : "API Key Created Successfully!"}
          </DialogTitle>
        </DialogHeader>

        {!newToken ? (
          <form
            id="token-form"
            onSubmit={handleSubmit(onSubmit)}
            className="space-y-4 py-2">
            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-2">
                <Label htmlFor="token-name">Key Name</Label>
                <Controller
                  name="tokenName"
                  control={control}
                  render={({ field, fieldState }) => (
                    <>
                      <Input
                        id="token-name"
                        {...field}
                        placeholder="e.g., Production API Key"
                        aria-invalid={!!fieldState.error}
                        aria-describedby={
                          fieldState.error ? "token-name-error" : undefined
                        }
                      />
                      {fieldState.error && (
                        <span
                          id="token-name-error"
                          className="text-sm text-red-500">
                          {fieldState.error.message}
                        </span>
                      )}
                    </>
                  )}
                />
              </div>

              <div className="flex flex-col gap-2">
                <Label htmlFor="expiration">Expiration (days)</Label>
                <Controller
                  name="expirationDays"
                  control={control}
                  render={({ field }) => (
                    <Select onValueChange={field.onChange} value={field.value}>
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Select expiration period" />
                      </SelectTrigger>
                      <SelectContent className="overflow-visible">
                        <SelectItem value="7">7 days</SelectItem>
                        <SelectItem value="30">30 days</SelectItem>
                        <SelectItem value="90">90 days</SelectItem>
                        <SelectItem value="365">1 year</SelectItem>
                        <SelectItem value="0">Never expire</SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                />
                {errors.expirationDays && (
                  <p className="text-sm text-red-500">
                    {errors.expirationDays.message}
                  </p>
                )}
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="description">Description (Optional)</Label>
              <Controller
                name="description"
                control={control}
                render={({ field, fieldState }) => (
                  <>
                    <Textarea
                      {...field}
                      id="description"
                      placeholder="Describe what this api key is used for..."
                      aria-invalid={!!fieldState.error}
                      aria-describedby={
                        fieldState.error ? "description-error" : undefined
                      }
                    />
                    {fieldState.error && (
                      <span
                        id="description-error"
                        className="text-sm text-red-500">
                        {fieldState.error.message}
                      </span>
                    )}
                  </>
                )}
              />
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="selectedScopes">Scope Selection</Label>
              <Controller
                name="selectedScopes"
                control={control}
                render={({ field }) => (
                  <ScopeSelection
                    selectedScopes={field.value}
                    onScopeChange={field.onChange}
                  />
                )}
              />
              {errors.selectedScopes && (
                <p className="text-sm text-red-500">
                  {errors.selectedScopes.message}
                </p>
              )}
            </div>
          </form>
        ) : (
          <div className="space-y-5 py-2">
            <div className="rounded-md border border-yellow-300 bg-yellow-50 text-yellow-900 dark:bg-yellow-950/40 dark:text-yellow-100 p-4 text-sm">
              <span className="font-medium">Important:</span> This is the only
              time you&apos;ll see this api key. Please copy it now and store it
              securely.
            </div>

            <div className="border-2 border-dashed rounded-md p-4 flex flex-col gap-2">
              <div className="text-sm mb-2 text-center">
                <span className="font-semibold">Key Name:</span>{" "}
                {createdMeta?.name}
              </div>
              <div className="flex gap-3 items-center">
                <div className="relative flex-1 bg-gray-100 dark:bg-gray-800 p-3 rounded-md overflow-auto text-center border">
                  <code className="text-xs break-all">
                    {isTokenVisible ? newToken : maskPassword(newToken)}
                  </code>
                </div>
              </div>
              <div className="flex gap-2 justify-center">
                <Button
                  onClick={() => {
                    handleCopyToken();
                  }}>
                  Copy API Key
                </Button>
                <Button
                  variant="secondary"
                  onClick={() => setIsTokenVisible((v) => !v)}>
                  {isTokenVisible ? "Hide API Key" : "Show API Key"}
                </Button>
              </div>
            </div>

            <div>
              <div className="text-sm font-semibold mb-2">Selected Scopes:</div>
              <div className="flex flex-wrap gap-2">
                {createdMeta?.scopes?.map((s) => (
                  <Badge
                    key={s}
                    className="bg-gray-100 text-gray-800"
                    variant="outline">
                    {s}
                  </Badge>
                ))}
              </div>
            </div>
          </div>
        )}

        <DialogFooter className="flex justify-end">
          {!newToken ? (
            <>
              <Button variant="outline" onClick={handleClose}>
                Cancel
              </Button>
              <Button
                type="submit"
                form="token-form"
                disabled={isPendingCreateToken}
                loading={isPendingCreateToken}>
                Create API Key
              </Button>
            </>
          ) : (
            <Button variant="outline" onClick={handleClose}>
              Close
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
