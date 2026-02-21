"use client";

import { useState, useCallback, useMemo, useRef, useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  ShieldCheck,
  Play,
  Copy,
  Check,
  AlertCircle,
  X,
  Plus,
  FileText,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PasswordInput } from "@/components/custom/password-input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { showSuccessToast, showErrorToast } from "@/components/custom/toast";
import { useDocumentTypeAgentToken } from "../agents/hooks/use-agent";
import { useListDFAll } from "../documents/[id]/content/format/hooks/use-formats";
import { useTextExtraction } from "./hooks/use-text-extraction";
import { useDebounce } from "@/utils/debounce";
import { MyFlexibleType, TestExtractionRequest } from "@/types/test-extraction";

// Zod schema for form validation
const extractionFormSchema = z.object({
  token: z.string().min(1, "Token is required"),
  dt_id: z.string().min(1, "Document Type is required"),
  df_id: z.string().min(1, "Document Format is required"),
  file: z
    .any()
    .refine(
      (file) => {
        if (!file) return false; // File is required
        const allowedTypes = [
          "application/pdf",
          "image/jpeg",
          "image/jpg",
          "image/png",
          "image/gif",
          "image/webp",
        ];
        return (
          typeof file === "object" &&
          file !== null &&
          "type" in file &&
          allowedTypes.includes(file.type)
        );
      },
      {
        message:
          "Only PDF and image files (JPEG, PNG, GIF, WebP) are supported",
      }
    )
    .refine(
      (file) => {
        if (!file) return false; // File is required
        return (
          typeof file === "object" &&
          file !== null &&
          "size" in file &&
          file.size <= 100 * 1024 * 1024
        ); // 100MB
      },
      { message: "File size must be less than 100MB" }
    ),
});

// TypeScript type derived from Zod schema
type ExtractionFormData = z.infer<typeof extractionFormSchema>;

export default function TestExtractionPage() {
  const [response, setResponse] = useState<MyFlexibleType | null>(null);
  const [copied, setCopied] = useState(false);
  const [showToken, setShowToken] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { createTokenMutate, isPendingCreateToken } = useTextExtraction();

  const {
    control,
    handleSubmit,
    formState: { errors },
    setValue,
    clearErrors,
    watch,
  } = useForm<ExtractionFormData>({
    resolver: zodResolver(extractionFormSchema),
    mode: "onChange",
    defaultValues: {
      token: "",
      dt_id: "",
      df_id: "",
      file: undefined,
    },
  });

  // Watch dt_id and token values
  const selectedDtId = watch("dt_id");
  const token = watch("token");

  // Debounce token to prevent excessive API calls
  const debouncedToken = useDebounce(token, 500);

  const { dataDTAll, isFetchingDTAll } =
    useDocumentTypeAgentToken(debouncedToken);
  const { data: dataDFAll, isFetching: isFetchingDFAll } = useListDFAll(
    selectedDtId && debouncedToken ? selectedDtId : "",
    debouncedToken || ""
  );

  // Clear df_id when dt_id changes
  const prevSelectedDtId = useRef(selectedDtId);
  useEffect(() => {
    if (prevSelectedDtId.current !== selectedDtId) {
      setValue("df_id", "");
      clearErrors("df_id");
      prevSelectedDtId.current = selectedDtId;
    }
  }, [selectedDtId, setValue, clearErrors]);

  // Memoized handlers for performance
  const handleFileUpload = useCallback(
    (file: File, fieldOnChange?: (value: File | undefined) => void) => {
      // Validate file type (PDF and images)
      const allowedTypes = [
        "application/pdf",
        "image/jpeg",
        "image/jpg",
        "image/png",
        "image/gif",
        "image/webp",
      ];
      if (!allowedTypes.includes(file.type)) {
        showErrorToast(
          "Only PDF and image files (JPEG, PNG, GIF, WebP) are supported"
        );
        return;
      }

      // Validate file size (100MB limit)
      if (file.size > 100 * 1024 * 1024) {
        showErrorToast("File size must be less than 100MB");
        return;
      }

      if (fieldOnChange) {
        fieldOnChange(file);
      } else {
        setValue("file", file);
      }
      clearErrors("file");
    },
    [setValue, clearErrors]
  );

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
  }, []);

  const onSubmit = useCallback(
    async (data: ExtractionFormData) => {
      setResponse(null);
      createTokenMutate(data as TestExtractionRequest).then((res) => {
        setResponse(res.data);
      });
    },
    [createTokenMutate]
  );

  const copyToClipboard = useCallback(async () => {
    if (!response) return;

    try {
      await navigator.clipboard.writeText(JSON.stringify(response, null, 2));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      showSuccessToast("Response copied to clipboard");
    } catch {
      showErrorToast("Failed to copy to clipboard");
    }
  }, [response]);

  // Memoized formatted JSON for performance
  const formattedJson = useMemo(() => {
    if (!response) return null;
    return JSON.stringify(response, null, 2);
  }, [response]);

  return (
    <div className="mx-auto w-full p-6 flex flex-col gap-6 h-full overflow-hidden">
      <div className="flex items-center justify-center">
        <div className="flex flex-col items-center gap-2 w-full">
          <div className="flex items-center gap-2">
            <ShieldCheck size={40} strokeWidth={2} color="#1a5c78" />
            <div className="text-4xl font-bold text-gray-800 dark:text-gray-300">
              Test Extraction
            </div>
          </div>
          <div className="text-gray-600 dark:text-gray-500">
            Test the extraction of a document using the API key.
          </div>
        </div>
      </div>

      <div className="flex-1 grid gap-4 grid-cols-10 bg-background">
        {/* Left Section - Input Form (4 columns) */}
        <Card className="col-span-4 bg-background">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Play className="h-5 w-5" />
              API Parameters
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 overflow-y-auto p-4">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
              <Controller
                name="token"
                control={control}
                render={({ field }) => (
                  <PasswordInput
                    label="API Key"
                    required
                    placeholder="Enter your API Key"
                    value={field.value}
                    onChange={field.onChange}
                    onBlur={field.onBlur}
                    isVisible={showToken}
                    onToggleVisibility={() => setShowToken(!showToken)}
                    error={errors.token?.message}
                    className={errors.token ? "border-red-500" : ""}
                  />
                )}
              />

              <Controller
                name="dt_id"
                control={control}
                render={({ field }) => (
                  <div className="space-y-2">
                    <Label htmlFor="dt_id">
                      Document Type <span className="text-red-500">*</span>
                    </Label>
                    <Select
                      value={field.value}
                      onValueChange={field.onChange}
                      disabled={isFetchingDTAll || !debouncedToken}>
                      <SelectTrigger
                        className={`w-full ${
                          errors.dt_id ? "border-red-500" : ""
                        }`}>
                        <SelectValue placeholder="Select document type" />
                      </SelectTrigger>
                      <SelectContent className="overflow-hidden">
                        {(dataDTAll || []).map((item) => (
                          <SelectItem key={item.id} value={item.id}>
                            {item.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {errors.dt_id && (
                      <p className="text-sm text-red-500 flex items-center gap-1">
                        <AlertCircle className="h-4 w-4" />
                        {errors.dt_id.message}
                      </p>
                    )}
                  </div>
                )}
              />

              <Controller
                name="df_id"
                control={control}
                render={({ field }) => (
                  <div className="space-y-2">
                    <Label htmlFor="df_id">
                      Document Format <span className="text-red-500">*</span>
                    </Label>
                    <Select
                      value={field.value}
                      onValueChange={field.onChange}
                      disabled={
                        isFetchingDFAll || !selectedDtId || !debouncedToken
                      }>
                      <SelectTrigger
                        className={`w-full ${
                          errors.df_id ? "border-red-500" : ""
                        }`}>
                        <SelectValue placeholder="Select document format" />
                      </SelectTrigger>
                      <SelectContent className="overflow-hidden">
                        {(dataDFAll || []).map((item) => (
                          <SelectItem key={item.id} value={item.id}>
                            {item.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {errors.df_id && (
                      <p className="text-sm text-red-500 flex items-center gap-1">
                        <AlertCircle className="h-4 w-4" />
                        {errors.df_id.message}
                      </p>
                    )}
                  </div>
                )}
              />

              {/* File Upload Section */}
              <Controller
                name="file"
                control={control}
                render={({ field }) => (
                  <div className="space-y-2">
                    <Label className="text-sm">
                      Upload Document <span className="text-red-500">*</span>
                    </Label>
                    <div
                      onDrop={(e) => {
                        e.preventDefault();
                        const file = e.dataTransfer.files[0];
                        if (file) {
                          handleFileUpload(file, field.onChange);
                        }
                      }}
                      onDragOver={handleDragOver}
                      onDragLeave={handleDragLeave}>
                      {field.value ? (
                        <div className="flex items-center justify-between gap-2 p-2 rounded-lg border border-gray-200">
                          <div className="flex items-center gap-2 min-w-0 flex-1">
                            <FileText className="h-5 w-5 text-gray-500 shrink-0 mt-0.5" />

                            <div className="flex-1 min-w-0 w-0">
                              <span
                                title={field.value.name}
                                className="text-gray-700 font-medium whitespace-pre-wrap break-all break-words inline-block w-full">
                                {field.value.name}
                              </span>
                            </div>
                          </div>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            onClick={() => {
                              field.onChange(undefined);
                              if (fileInputRef.current) {
                                fileInputRef.current.value = "";
                              }
                            }}
                            className="text-gray-500 hover:text-red-600 shrink-0 pointer-events-auto">
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                      ) : (
                        <div
                          className="cursor-pointer"
                          onClick={() => fileInputRef.current?.click()}>
                          <div
                            className={`border-2 border-dashed border-muted-foreground/25 rounded-lg p-2 text-center transition-colors group-hover:border-primary ${
                              errors.file ? "border-red-500" : ""
                            }`}>
                            <div className="flex flex-col items-center justify-center space-y-2">
                              <Plus className="h-6 w-6 text-gray-400 group-hover:text-primary transition-colors" />
                              <div>
                                <p className="text-sm font-medium text-primary">
                                  Add Files
                                </p>
                                <p className="text-xs text-muted-foreground">
                                  Drag, drop a PDF or image file here and select
                                  it
                                </p>
                              </div>
                            </div>
                          </div>
                          <input
                            ref={fileInputRef}
                            type="file"
                            accept=".pdf,.jpg,.jpeg,.png,.gif,.webp"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) {
                                handleFileUpload(file, field.onChange);
                              }
                            }}
                            className="hidden"
                          />
                        </div>
                      )}
                    </div>
                    {errors.file && (
                      <p className="text-sm text-red-500 flex items-center gap-1">
                        <AlertCircle className="h-4 w-4" />
                        {typeof errors.file.message === "string"
                          ? errors.file.message
                          : "Invalid file"}
                      </p>
                    )}
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      Supported formats: PDF, JPEG, PNG, GIF, WebP (Max 100MB)
                    </p>
                  </div>
                )}
              />

              <Button
                type="submit"
                className="w-full"
                disabled={isPendingCreateToken}
                loading={isPendingCreateToken}>
                <Play className="h-4 w-4 mr-2" />
                Test Extraction
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Right Section - Response Preview (6 columns) */}
        <Card className="h-full col-span-6 bg-background">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>API Response</span>
              {response && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={copyToClipboard}
                  className="flex items-center gap-2">
                  {copied ? (
                    <>
                      <Check className="h-4 w-4" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" />
                      Copy
                    </>
                  )}
                </Button>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent className="h-full flex flex-col">
            {response ? (
              <div className="flex-1 overflow-y-auto max-h-[570px] border rounded-lg">
                <pre className="bg-blue-50 dark:bg-zinc-800 p-3 rounded-lg text-sm whitespace-pre-wrap break-words overflow-wrap-anywhere">
                  <code className="text-blue-900 dark:text-zinc-200">
                    {formattedJson}
                  </code>
                </pre>
              </div>
            ) : (
              <div className="h-full flex items-center justify-center text-gray-500 dark:text-gray-400">
                <div className="flex flex-col items-center justify-center">
                  <ShieldCheck className="h-12 w-12 mb-4 opacity-50" />
                  <div>
                    No response yet. Click &quot;Test Extraction&quot; to see
                    results.
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
