"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, Controller } from "react-hook-form";
import { z } from "zod";
import { useEffect, useMemo, useCallback, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { PasswordInput } from "@/components/custom/password-input";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Save } from "lucide-react";
import { useListLanguageModel } from "@/app/agents/hooks/use-agent";
import {
  useGetLlmConfigAzure,
  useTestSettingModels,
  useUpdateSettingModelsKnowledgeBase,
} from "../hooks/use-setting-models";
import {
  BaseModelConfig,
  TestLlmConfigRequest,
  UpdateLlmConfigRequest,
} from "@/types/settings";
import { decryptApiKey, encryptApiKey } from "@/utils/crypto";

// ============================================================================
// CONSTANTS & TYPES
// ============================================================================
const PROVIDERS = [
  { label: "Azure OpenAI", value: "azure-openai" },
  { label: "OpenAI", value: "openai" },
  { label: "Google", value: "googleai" },
] as const;

type ProviderType = (typeof PROVIDERS)[number]["value"];

const PROVIDER_WITH_MODEL_LIST: ProviderType[] = ["openai", "googleai"];

// ============================================================================
// VALIDATION SCHEMA
// ============================================================================
const createValidationSchema = () => {
  const baseSchema = z.object({
    useDefaultKey: z.boolean(),
    provider: z.string().min(1, "Provider is required"),
    modelName: z
      .string()
      .max(100, "Model name cannot exceed 100 characters")
      .optional(),
    baseUrl: z
      .string()
      .max(100, "Base URL cannot exceed 100 characters")
      .optional()
      .refine(
        (value) => !value?.trim() || /^https?:\/\/.+$/.test(value.trim()),
        { message: "Please enter a valid URL" }
      ),
    deploymentName: z
      .string()
      .max(100, "Deployment name cannot exceed 100 characters")
      .optional(),
    apiKey: z
      .string()
      .max(200, "API key cannot exceed 200 characters")
      .optional(),
  });

  return baseSchema.superRefine((data, ctx) => {
    if (!data.provider) return;

    const isUsingCustomKey = !data.useDefaultKey;
    const isAzure = data.provider === "azure-openai";
    const needsModelName =
      data.useDefaultKey ||
      PROVIDER_WITH_MODEL_LIST.includes(data.provider as ProviderType);

    // Validate model name
    if (needsModelName && !data.modelName) {
      ctx.addIssue({
        path: ["modelName"],
        code: "custom",
        message: "Model name is required",
      });
    }

    // Validate Azure-specific fields
    if (isUsingCustomKey && isAzure) {
      if (!data.baseUrl) {
        ctx.addIssue({
          path: ["baseUrl"],
          code: "custom",
          message: "Base URL is required for Azure OpenAI",
        });
      }
      if (!data.deploymentName) {
        ctx.addIssue({
          path: ["deploymentName"],
          code: "custom",
          message: "Deployment name is required for Azure OpenAI",
        });
      }
    }

    // Validate API key
    if (isUsingCustomKey && !data.apiKey) {
      ctx.addIssue({
        path: ["apiKey"],
        code: "custom",
        message: "API key is required",
      });
    }
  });
};

type SchemaFormType = z.infer<ReturnType<typeof createValidationSchema>>;

interface RerankingViewProps {
  reranking: BaseModelConfig | undefined;
  isPendingGetLlmConfig: boolean;
  onDirtyChange?: (dirty: boolean) => void;
}

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================
const getDefaultFormValues = (): SchemaFormType => ({
  useDefaultKey: true,
  provider: "",
  modelName: "",
  baseUrl: "",
  deploymentName: "",
  apiKey: "",
});

const buildPayload = (
  values: SchemaFormType
): UpdateLlmConfigRequest | TestLlmConfigRequest => {
  const basePayload: BaseModelConfig = {
    provider: values.provider || "",
    name: values.modelName || "",
    api_key: "",
    deployment_name: "",
    base_url: "",
    api_version: "",
  };

  if (values.useDefaultKey) {
    return { rerank: basePayload };
  }

  // Custom key configuration
  const customPayload: BaseModelConfig = {
    ...basePayload,
    api_key: values.apiKey ? encryptApiKey(values.apiKey) : "",
  };

  // Add Azure-specific fields
  if (values.provider === "azure-openai") {
    return {
      rerank: {
        ...customPayload,
        deployment_name: values.deploymentName ?? "",
        base_url: values.baseUrl ?? "",
      },
    };
  }

  return { rerank: customPayload };
};

// ============================================================================
// MAIN COMPONENT
// ============================================================================
export function RerankingView({
  reranking,
  isPendingGetLlmConfig,
  onDirtyChange,
}: RerankingViewProps) {
  const isInitializedRef = useRef(false);
  const previousProviderRef = useRef<string>("");
  const originalData = useRef<SchemaFormType | null>(null);

  // ============================================================================
  // API HOOKS
  // ============================================================================
  const {
    updateLlmConfigKnowledgeBaseMutate,
    isPendingUpdateLlmConfigKnowledgeBase,
  } = useUpdateSettingModelsKnowledgeBase();
  const { testLlmConfigMutation, isPendingTestLlmConfig } =
    useTestSettingModels();
  const { dataLlmConfigAzure, isPendingGetLlmConfigAzure } =
    useGetLlmConfigAzure();

  // ============================================================================
  // FORM SETUP
  // ============================================================================
  const form = useForm<SchemaFormType>({
    resolver: zodResolver(createValidationSchema()),
    defaultValues: getDefaultFormValues(),
    mode: "onChange",
  });

  const provider = form.watch("provider");
  const useDefaultKey = form.watch("useDefaultKey");
  const apiKeyValue = form.watch("apiKey");

  // ============================================================================
  // DERIVED STATE
  // ============================================================================
  const { dataListModel, isFetchingListModel } = useListLanguageModel(
    PROVIDER_WITH_MODEL_LIST.includes(provider as ProviderType) ? provider : "",
    "rerank"
  );

  const showModelName = useMemo(
    () =>
      useDefaultKey ||
      PROVIDER_WITH_MODEL_LIST.includes(provider as ProviderType),
    [useDefaultKey, provider]
  );

  const showAzureFields = useMemo(
    () => !useDefaultKey && provider === "azure-openai",
    [useDefaultKey, provider]
  );

  const availableModels = useMemo(() => {
    if (provider === "azure-openai") return dataLlmConfigAzure || [];
    if (PROVIDER_WITH_MODEL_LIST.includes(provider as ProviderType))
      return dataListModel || [];
    return [];
  }, [provider, dataListModel, dataLlmConfigAzure]);

  const isLoadingModels = useMemo(
    () => isFetchingListModel || isPendingGetLlmConfigAzure,
    [isFetchingListModel, isPendingGetLlmConfigAzure]
  );

  // Track API key verification state
  const isApiKeyVerified = useMemo(() => {
    if (useDefaultKey) return true;
    if (!reranking?.api_key) return false;
    if (!apiKeyValue) return false;

    const decryptedServerKey = decryptApiKey(reranking.api_key);
    return apiKeyValue === decryptedServerKey;
  }, [useDefaultKey, reranking?.api_key, apiKeyValue]);

  // ============================================================================
  // FORM STATE SYNC
  // ============================================================================

  // Report dirty state to parent
  useEffect(() => {
    onDirtyChange?.(form.formState.isDirty);
  }, [form.formState.isDirty, onDirtyChange]);

  // Initialize form with server data (only once)
  useEffect(() => {
    if (!reranking || isInitializedRef.current) return;

    const formValues: SchemaFormType = {
      provider: reranking.provider || "",
      modelName: "", // Will be set after models load
      baseUrl: reranking.base_url || "",
      deploymentName: reranking.deployment_name || "",
      apiKey: reranking.api_key
        ? decryptApiKey(reranking.api_key)
        : "",
      useDefaultKey: !reranking.api_key,
    };
    // Store original snapshot from server config
    originalData.current = formValues;
    form.reset(formValues, { keepDefaultValues: false });
    isInitializedRef.current = true;
    previousProviderRef.current = reranking.provider || "";
  }, [reranking, form]);

  // Set model name after models are loaded
  useEffect(() => {
    if (!reranking || !isInitializedRef.current) return;
    if (reranking.provider !== provider) return;
    if (!availableModels.length) return;

    const currentModelName = form.getValues("modelName");
    if (currentModelName) return; // Already set

    const modelExists = availableModels.includes(reranking.name);
    if (modelExists) {
      form.setValue("modelName", reranking.name, { shouldDirty: false });
      // Keep original snapshot aligned with initial model name
      if (originalData.current) {
        originalData.current = {
          ...originalData.current,
          modelName: reranking.name,
        };
      }
    }
  }, [availableModels, reranking, provider, form]);

  // Handle provider change - reset or restore fields
  useEffect(() => {
    if (
      !previousProviderRef.current ||
      previousProviderRef.current === provider
    ) {
      previousProviderRef.current = provider;
      return;
    }

    // Check if switching back to original provider from server config
    const isSwitchingBackToOriginal = reranking?.provider === provider;

    if (isSwitchingBackToOriginal && reranking) {
      // Restore model name from server config
      if (reranking.name) {
        form.setValue("modelName", reranking.name, {
          shouldValidate: false,
          shouldDirty: true,
        });
      }

      // Restore API key if exists and not using default key
      if (reranking.api_key && !useDefaultKey) {
        form.setValue("apiKey", decryptApiKey(reranking.api_key), {
          shouldValidate: false,
          shouldDirty: true,
        });
      }

      // Restore Azure fields if switching back to Azure
      if (provider === "azure-openai") {
        form.setValue("baseUrl", reranking.base_url || "", {
          shouldValidate: false,
          shouldDirty: true,
        });
        form.setValue(
          "deploymentName",
          reranking.deployment_name || "",
          {
            shouldValidate: false,
            shouldDirty: true,
          }
        );
      }
    } else {
      // Switching to different provider - reset fields
      form.setValue("modelName", "", {
        shouldValidate: false,
        shouldDirty: true,
      });

      // Reset API key when switching providers (unless using default key)
      if (!useDefaultKey) {
        form.setValue("apiKey", "", {
          shouldValidate: false,
          shouldDirty: true,
        });
      }
    }

    // Reset Azure fields when switching away from Azure
    if (
      previousProviderRef.current === "azure-openai" &&
      provider !== "azure-openai"
    ) {
      form.setValue("baseUrl", "", {
        shouldValidate: false,
        shouldDirty: true,
      });
      form.setValue("deploymentName", "", {
        shouldValidate: false,
        shouldDirty: true,
      });
    }

    form.clearErrors();
    previousProviderRef.current = provider;
  }, [provider, useDefaultKey, form, reranking]);

  // ============================================================================
  // EVENT HANDLERS
  // ============================================================================

  const handleUseDefaultKeyChange = useCallback(
    (checked: boolean) => {
      form.setValue("useDefaultKey", checked, { shouldDirty: true });
      form.clearErrors();
    },
    [form]
  );

  const handleProviderChange = useCallback(
    (value: string) => {
      form.setValue("provider", value, { shouldDirty: true });
      form.clearErrors();
    },
    [form]
  );

  const handleModelNameChange = useCallback(
    (value: string) => {
      form.setValue("modelName", value, { shouldDirty: true });
      form.clearErrors("modelName");
    },
    [form]
  );

  const handleApiKeyChange = useCallback(
    (value: string) => {
      form.setValue("apiKey", value, { shouldDirty: true });
      form.clearErrors("apiKey");
    },
    [form]
  );

  const [isApiKeyVisible, setIsApiKeyVisible] = useState(false);

  const handleVerifyApiKey = useCallback(
    async (values: SchemaFormType) => {
      try {
        const payload = buildPayload(values);
        await testLlmConfigMutation(payload as TestLlmConfigRequest);
        // Success - verification state will update via useMemo
      } catch {
        form.setError("apiKey", {
          type: "manual",
          message: "API key not valid. Please enter a valid API key.",
        });
      }
    },
    [testLlmConfigMutation, form]
  );

  const handleSave = useCallback(
    async (values: SchemaFormType) => {
      const payload = buildPayload(values);
      await updateLlmConfigKnowledgeBaseMutate(payload as UpdateLlmConfigRequest);

      // Reset form with current values to clear dirty state
      form.reset(values, { keepDefaultValues: false });
      // Update original snapshot to saved values
      originalData.current = values;
    },
    [updateLlmConfigKnowledgeBaseMutate, form]
  );

  const handleSaveClick = useCallback(async () => {
    const isValid = await form.trigger();
    if (!isValid) return;

    const formValues = form.getValues();

    // Check if API key needs verification
    if (!formValues.useDefaultKey && formValues.apiKey && !isApiKeyVerified) {
      form.setError("apiKey", {
        type: "manual",
        message: "Please verify your API key before saving",
      });
      return;
    }

    form.handleSubmit(handleSave)();
  }, [form, isApiKeyVerified, handleSave]);

  // ============================================================================
  // RENDER HELPERS
  // ============================================================================

  useEffect(() => {
    const handleResetToOriginal = () => {
      if (originalData.current) {
        form.reset(originalData.current);
        window.dispatchEvent(new CustomEvent("formResetComplete"));
      }
    };

    window.addEventListener("resetFormToOriginalData", handleResetToOriginal);

    return () => {
      window.removeEventListener(
        "resetFormToOriginalData",
        handleResetToOriginal
      );
    };
  }, [form]);

  // ============================================================================
  // RENDER
  // ============================================================================

  return (
    <div>
      <form onSubmit={form.handleSubmit(handleSave)} className="space-y-8">
        <Card>
          <CardContent className="pt-6 space-y-6">
            {/* Use Default Key Checkbox */}
            <div className="flex items-center space-x-2">
              <Controller
                name="useDefaultKey"
                control={form.control}
                render={({ field }) => (
                  <Checkbox
                    checked={field.value}
                    onCheckedChange={handleUseDefaultKeyChange}
                    id="use-default-key"
                  />
                )}
              />
              <Label htmlFor="use-default-key">Use the default key</Label>
            </div>

            {/* Provider Select */}
            <div className="space-y-2">
              <Label>Provider</Label>
              <Controller
                name="provider"
                control={form.control}
                render={({ field, fieldState }) => (
                  <>
                    <Select
                      value={field.value}
                      onValueChange={handleProviderChange}>
                      <SelectTrigger
                        className={`w-full ${
                          fieldState.error
                            ? "border-red-500 focus:ring-red-500 focus:border-red-500"
                            : ""
                        }`}>
                        {isPendingGetLlmConfig && !reranking ? (
                          <div className="px-4 py-2 text-muted-foreground text-sm">
                          Loading...
                        </div>
                        ) : (
                          <SelectValue placeholder="Select a provider" />
                        )}
                      </SelectTrigger>
                      <SelectContent className="overflow-visible">
                        {PROVIDERS.map(({ label, value }) => (
                          <SelectItem key={value} value={value}>
                            {label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {fieldState.error && (
                      <span className="text-sm text-red-500">
                        {fieldState.error.message}
                      </span>
                    )}
                  </>
                )}
              />
            </div>

            {/* Model Name Select */}
            {showModelName && (
              <div className="space-y-2">
                <Label>Model Name</Label>
                <Controller
                  name="modelName"
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <>
                      <Select
                        value={field.value || ""}
                        onValueChange={handleModelNameChange}
                        disabled={!provider || isLoadingModels}>
                        <SelectTrigger
                          className={`w-full ${
                            fieldState.error
                              ? "border-red-500 focus:ring-red-500 focus:border-red-500"
                              : ""
                          }`}>
                          {isLoadingModels || isPendingGetLlmConfig ? (
                            <div className="px-4 py-2 text-muted-foreground text-sm">
                            Loading...
                          </div>
                          ) : (
                            <SelectValue placeholder="Select a model" />
                          )}
                        </SelectTrigger>
                        <SelectContent className="overflow-visible">
                          {availableModels.map((model) => (
                                <SelectItem key={model} value={model}>
                                  {model}
                                </SelectItem>
                              ))}
                        </SelectContent>
                      </Select>
                      {fieldState.error && (
                        <span
                          id="model-name-error"
                          className="text-sm text-red-500">
                          {fieldState.error.message}
                        </span>
                      )}
                    </>
                  )}
                />
              </div>
            )}

            {/* Azure-specific Fields */}
            {showAzureFields && (
              <>
                <div className="space-y-2">
                  <Label>Base URL</Label>
                  <Controller
                    name="baseUrl"
                    control={form.control}
                    render={({ field, fieldState }) => (
                      <>
                        <Input
                          type="url"
                          placeholder="https://your-resource.openai.azure.com"
                          {...field}
                          aria-invalid={!!fieldState.error}
                          aria-describedby={
                            fieldState.error ? "base-url-error" : undefined
                          }
                        />
                        {fieldState.error && (
                          <span
                            id="base-url-error"
                            className="text-sm text-red-500">
                            {fieldState.error.message}
                          </span>
                        )}
                      </>
                    )}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Deployment Name</Label>
                  <Controller
                    name="deploymentName"
                    control={form.control}
                    render={({ field, fieldState }) => (
                      <>
                        <Input
                          type="text"
                          placeholder="Enter deployment name"
                          {...field}
                          aria-invalid={!!fieldState.error}
                          aria-describedby={
                            fieldState.error
                              ? "deployment-name-error"
                              : undefined
                          }
                        />
                        {fieldState.error && (
                          <span
                            id="deployment-name-error"
                            className="text-sm text-red-500">
                            {fieldState.error.message}
                          </span>
                        )}
                      </>
                    )}
                  />
                </div>
              </>
            )}

            {/* API Key Input */}
            {!useDefaultKey && (
              <div className="space-y-2">
                <Label>API Key</Label>
                <Controller
                  name="apiKey"
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <PasswordInput
                      readOnly={provider === "azure-openai"}
                      placeholder="Enter API key"
                      value={field.value || ""}
                      onChange={handleApiKeyChange}
                      onBlur={field.onBlur}
                      isVisible={isApiKeyVisible}
                      onToggleVisibility={() =>
                        setIsApiKeyVisible((prev) => !prev)
                      }
                      error={fieldState.error?.message}
                    />
                  )}
                />
              </div>
            )}
          </CardContent>
        </Card>

        {/* Action Buttons */}
        <div className="flex justify-end gap-2">
          {!useDefaultKey && (
            <Button
              type="button"
              variant="default"
              loading={isPendingTestLlmConfig}
              disabled={isPendingTestLlmConfig || !provider}
              onClick={form.handleSubmit(handleVerifyApiKey)}>
              Verify
            </Button>
          )}
          <Button
            type="button"
            variant="default"
            onClick={handleSaveClick}
            disabled={
              isPendingUpdateLlmConfigKnowledgeBase ||
              Object.keys(form.formState.errors).length > 0
            }
            loading={isPendingUpdateLlmConfigKnowledgeBase}>
            <Save className="h-4 w-4" />
            Save
          </Button>
        </div>
      </form>
    </div>
  );
}