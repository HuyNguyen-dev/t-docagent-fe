"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Controller, useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Save, CirclePlus, CircleMinus } from "lucide-react";
import { useEffect, useState } from "react";
import { PasswordInput } from "@/components/custom/password-input";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

import { z } from "zod";
import {
  useTestSettingModels,
  useUpdateSettingModels,
} from "../hooks/use-setting-models";
import { decryptApiKey, encryptApiKey } from "@/utils/crypto";
import { Skeleton } from "@/components/ui/skeleton";
// import NavigationGuard from "@/components/custom/navigation-guard";
import { AzureOpenai } from "@/types/settings";

const azureKeySchema = z
  .object({
    model_name: z
      .string()
      .max(100, "Model name cannot exceed 100 characters")
      .optional(),
    base_url: z
      .string()
      .max(100, "Base URL cannot exceed 100 characters")
      .refine(
        (value) => {
          if (!value?.trim()) return true;
          return /^https?:\/\/.+$/.test(value.trim());
        },
        {
          message: "Please enter a valid URL",
        }
      )
      .optional(),
    deployment_name: z
      .string()
      .max(100, "Deployment name cannot exceed 100 characters")
      .optional(),
    api_key: z
      .string()
      .max(200, "API key cannot exceed 200 characters")
      .optional(),
  })
  .superRefine((data, ctx) => {
    // Check if any field has a value
    const hasAnyValue = Object.values(data).some(
      (value) => value?.trim() !== ""
    );

    // If no fields have values, validation passes
    if (!hasAnyValue) return;

    // If any field has a value, all fields become required
    if (!data.model_name?.trim()) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Model name is required",
        path: ["model_name"],
      });
    }

    if (!data.base_url?.trim()) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Base URL is required",
        path: ["base_url"],
      });
    }

    if (!data.deployment_name?.trim()) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Deployment name is required",
        path: ["deployment_name"],
      });
    }

    if (!data.api_key?.trim()) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "API key is required",
        path: ["api_key"],
      });
    }
  });

const settingsSchema = z.object({
  open_ai_key: z
    .string()
    .max(500, "OpenAI API key cannot exceed 500 characters"),
  google_key: z
    .string()
    .max(500, "Google API key cannot exceed 500 characters"),
  // Azure config is optional; when empty/null it should not fail validation
  azure_key: z.array(azureKeySchema).optional(),
});

export type AzureKeyForm = z.infer<typeof azureKeySchema>;
export type SettingsForm = z.infer<typeof settingsSchema>;

const isAzureConfigComplete = (data: {
  model_name?: string;
  base_url?: string;
  deployment_name?: string;
  api_key?: string;
}) => {
  return !!(
    data.model_name?.trim() &&
    data.base_url?.trim() &&
    data.deployment_name?.trim() &&
    data.api_key?.trim()
  );
};

interface DefaultViewType {
  dataLlmConfigDefault: {
    openai_api_key: string;
    google_api_key: string;
    azure_openai: AzureOpenai[];
  };
  isPendingGetLlmConfig: boolean;
  onDirtyChange?: (dirty: boolean) => void;
}

export function DefaultView({
  dataLlmConfigDefault,
  isPendingGetLlmConfig,
  onDirtyChange,
}: DefaultViewType) {
  const [showOpenAiKey, setShowOpenAiKey] = useState<boolean>(false);
  const [showGoogleKey, setShowGoogleKey] = useState<boolean>(false);
  const [visibleAzureKeys, setVisibleAzureKeys] = useState<number[]>([]);
  const [isVerifyingOpenAI, setIsVerifyingOpenAI] = useState<boolean>(false);
  const [isVerifyingGoogle, setIsVerifyingGoogle] = useState<boolean>(false);
  const [isOpenAIVerified, setIsOpenAIVerified] = useState<boolean>(false);
  const [isGoogleVerified, setIsGoogleVerified] = useState<boolean>(false);
  const [verifyingAzureIndexes, setVerifyingAzureIndexes] = useState<number[]>(
    []
  );
  const [verifiedAzureIndexes, setVerifiedAzureIndexes] = useState<number[]>(
    []
  );
  const { testLlmConfigMutation } = useTestSettingModels();
  const { updateLlmConfigMutation, isPendingUpdateLlmConfig } =
    useUpdateSettingModels();
  const form = useForm<SettingsForm>({
    resolver: zodResolver(settingsSchema),
    mode: "onChange",
    defaultValues: {
      open_ai_key: "",
      google_key: "",
      azure_key: [],
    },
  });

  // Report dirty state to parent so it can block navigation between sub-views
  useEffect(() => {
    onDirtyChange?.(form.formState.isDirty);
  }, [form.formState.isDirty, onDirtyChange]);

  // NavigationGuard already handles beforeunload; no extra listener needed here
  // Initialize form with server config once data is loaded
  useEffect(() => {
    if (!dataLlmConfigDefault) return;
    if (form.formState.isDirty) return;
    form.reset({
      open_ai_key: dataLlmConfigDefault.openai_api_key
        ? decryptApiKey(dataLlmConfigDefault.openai_api_key)
        : "",
      google_key: dataLlmConfigDefault.google_api_key
        ? decryptApiKey(dataLlmConfigDefault.google_api_key)
        : "",
      azure_key: Array.isArray(dataLlmConfigDefault.azure_openai)
        ? dataLlmConfigDefault.azure_openai.map((item) => ({
            model_name: item.name ?? "",
            base_url: item.base_url ?? "",
            deployment_name: item.deployment_name ?? "",
            api_key: item.api_key ? decryptApiKey(item.api_key) : "",
          }))
        : [],
    });
    if (dataLlmConfigDefault.openai_api_key) setIsOpenAIVerified(true);
    if (dataLlmConfigDefault.google_api_key) setIsGoogleVerified(true);
    if (
      Array.isArray(dataLlmConfigDefault.azure_openai) &&
      dataLlmConfigDefault.azure_openai.length > 0
    ) {
      setVerifiedAzureIndexes(
        dataLlmConfigDefault.azure_openai
          .map((item, index) => {
            if (item.api_key) {
              return index;
            }
            return -1;
          })
          .filter((index) => index !== -1)
      );
    }
  }, [dataLlmConfigDefault, form]);

  useEffect(() => {
    const resetListener = () => {
      if (!dataLlmConfigDefault) return;
      form.reset({
        open_ai_key: dataLlmConfigDefault.openai_api_key
          ? decryptApiKey(dataLlmConfigDefault.openai_api_key)
          : "",
        google_key: dataLlmConfigDefault.google_api_key
          ? decryptApiKey(dataLlmConfigDefault.google_api_key)
          : "",
        azure_key: Array.isArray(dataLlmConfigDefault.azure_openai)
          ? dataLlmConfigDefault.azure_openai.map((item) => ({
              model_name: item.name ?? "",
              base_url: item.base_url ?? "",
              deployment_name: item.deployment_name ?? "",
              api_key: item.api_key ? decryptApiKey(item.api_key) : "",
            }))
          : [],
      });
      setIsOpenAIVerified(!!dataLlmConfigDefault.openai_api_key);
      setIsGoogleVerified(!!dataLlmConfigDefault.google_api_key);
      // Notify parent that form reset is 
      window.dispatchEvent(new CustomEvent("formResetComplete"));
    };
    window.addEventListener("resetFormToOriginalData", resetListener);
    return () =>
      window.removeEventListener("resetFormToOriginalData", resetListener);
  }, [dataLlmConfigDefault, form]);

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "azure_key",
  });

  const handleSubmit = (values: SettingsForm) => {
    const cleanedAzureKeys = (values.azure_key ?? []).filter((item) => {
      return (
        item.model_name?.trim() !== "" ||
        item.base_url?.trim() !== "" ||
        item.deployment_name?.trim() !== "" ||
        item.api_key?.trim() !== ""
      );
    });

    updateLlmConfigMutation({
      openai_api_key: values.open_ai_key
        ? encryptApiKey(values.open_ai_key)
        : "",
      google_api_key: values.google_key ? encryptApiKey(values.google_key) : "",
      azure_openai: cleanedAzureKeys.map((item) => ({
        name: item.model_name ?? "",
        base_url: item.base_url ?? "",
        deployment_name: item.deployment_name ?? "",
        api_key: item.api_key ? encryptApiKey(item.api_key) : "",
      })),
    }).then(() => {
      // Mark current values as saved to clear dirty state and close guards
      const currentValues = form.getValues();
      form.reset(currentValues);
    });
  };

  // Show loading skeleton when fetching data
  if (isPendingGetLlmConfig) {
    return (
      <div className="space-y-8">
        {/* OpenAI Card Skeleton */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">OpenAI</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-10 w-full" />
            </div>
          </CardContent>
        </Card>

        {/* Google Card Skeleton */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Google</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-10 w-full" />
            </div>
          </CardContent>
        </Card>

        {/* Azure Card Skeleton */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Azure OpenAI</CardTitle>
          </CardHeader>
          <CardContent>
            <Card>
              <CardContent>
                <div className="space-y-4">
                  <Skeleton className="h-4 w-32" />
                  <div className="grid gap-4">
                    <div className="space-y-2">
                      <Skeleton className="h-4 w-20" />
                      <Skeleton className="h-10 w-full" />
                    </div>
                    <div className="space-y-2">
                      <Skeleton className="h-4 w-16" />
                      <Skeleton className="h-10 w-full" />
                    </div>
                    <div className="space-y-2">
                      <Skeleton className="h-4 w-28" />
                      <Skeleton className="h-10 w-full" />
                    </div>
                    <div className="space-y-2">
                      <Skeleton className="h-4 w-16" />
                      <Skeleton className="h-10 w-full" />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </CardContent>
        </Card>

        {/* Save Button Skeleton */}
        <div className="flex justify-end mt-6">
          <Skeleton className="h-10 w-32" />
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* <NavigationGuard when={form.formState.isDirty} message="You have unsaved changes. Leave without saving?" /> */}
      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-8">
        {/* OpenAI Card */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">OpenAI</CardTitle>
          </CardHeader>
          <CardContent>
            <Controller
              control={form.control}
              name="open_ai_key"
              render={({ field, fieldState }) => (
                <PasswordInput
                  {...field}
                  label="OpenAI API Key"
                  placeholder="Enter your OpenAI API key"
                  isVisible={showOpenAiKey}
                  onToggleVisibility={() => setShowOpenAiKey(!showOpenAiKey)}
                  onChange={(e) => {
                    field.onChange(e);
                    setIsOpenAIVerified(false);
                  }}
                  error={fieldState.error?.message}
                  rightElement={
                    <Button
                      type="button"
                      size="default"
                      variant="default"
                      onClick={async () => {
                        const isValid = await form.trigger("open_ai_key");
                        if (!isValid) return;
                        setIsVerifyingOpenAI(true);
                        try {
                          await testLlmConfigMutation({
                            openai_api_key: field.value
                              ? encryptApiKey(field.value)
                              : "",
                          });
                          setIsOpenAIVerified(true);
                        } catch {
                          setIsOpenAIVerified(false);
                          form.setError("open_ai_key", {
                            type: "manual",
                            message:
                              "API key not valid. Please enter a valid API key.",
                          });
                        } finally {
                          setIsVerifyingOpenAI(false);
                        }
                      }}
                      disabled={!field.value || isVerifyingOpenAI}
                      loading={isVerifyingOpenAI}>
                      Verify
                    </Button>
                  }
                />
              )}
            />
          </CardContent>
        </Card>

        {/* Google Card */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Google</CardTitle>
          </CardHeader>
          <CardContent>
            <Controller
              control={form.control}
              name="google_key"
              render={({ field, fieldState }) => (
                <PasswordInput
                  {...field}
                  label="Google API Key"
                  placeholder="Enter your Google API key"
                  isVisible={showGoogleKey}
                  onToggleVisibility={() => setShowGoogleKey(!showGoogleKey)}
                  onChange={(e) => {
                    field.onChange(e);
                    setIsGoogleVerified(false);
                  }}
                  error={fieldState.error?.message}
                  rightElement={
                    <Button
                      type="button"
                      variant="default"
                      size="default"
                      onClick={async () => {
                        const isValid = await form.trigger("google_key");
                        if (!isValid) return;
                        setIsVerifyingGoogle(true);
                        try {
                          await testLlmConfigMutation({
                            google_api_key: field.value
                              ? encryptApiKey(field.value)
                              : "",
                          });
                          setIsGoogleVerified(true);
                        } catch {
                          setIsGoogleVerified(false);
                          form.setError("google_key", {
                            type: "manual",
                            message:
                              "API key not valid. Please enter a valid API key.",
                          });
                        } finally {
                          setIsVerifyingGoogle(false);
                        }
                      }}
                      disabled={!field.value || isVerifyingGoogle}
                      loading={isVerifyingGoogle}>
                      Verify
                    </Button>
                  }
                />
              )}
            />
          </CardContent>
        </Card>

        {/* Azure Keys */}
        <Card>
          <CardHeader className="flex flex-row items-center">
            <div>
              <CardTitle className="text-lg">Azure OpenAI</CardTitle>
            </div>
            <Tooltip>
              <TooltipTrigger asChild>
                <CirclePlus
                  className="text-primary size-6 cursor-pointer"
                  onClick={() =>
                    append({
                      model_name: "",
                      base_url: "",
                      deployment_name: "",
                      api_key: "",
                    })
                  }
                />
              </TooltipTrigger>
              <TooltipContent>
                <p>Add Azure Configuration</p>
              </TooltipContent>
            </Tooltip>
          </CardHeader>
          <CardContent className="space-y-4">
            {fields.map((field, index) => (
              <Card key={field.id}>
                <CardContent>
                  <div className="flex items-start justify-between mb-4">
                    <h4 className="text-sm font-medium">
                      Azure Configuration {index + 1}
                    </h4>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <button
                          type="button"
                          className="size-6 text-red-500 cursor-pointer"
                          onClick={() => remove(index)}>
                          <CircleMinus className="w-full h-full" />
                        </button>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>Remove Azure Configuration</p>
                      </TooltipContent>
                    </Tooltip>
                  </div>

                  <div className="grid gap-4">
                    <Controller
                      control={form.control}
                      name={`azure_key.${index}.model_name`}
                      render={({ field, fieldState }) => (
                        <div className="space-y-2">
                          <label className="text-sm font-medium flex items-center gap-1">
                            Model Name
                            {/* <span className="text-red-500">*</span> */}
                          </label>
                          <Input
                            type="text"
                            placeholder="Enter your Model Name"
                            {...field}
                            aria-invalid={!!fieldState.error}
                            onChange={(e) => {
                              field.onChange(e);
                              form.trigger(`azure_key.${index}.model_name`);
                            }}
                          />
                          {fieldState.error && (
                            <p className="text-sm text-red-500">
                              {fieldState.error.message}
                            </p>
                          )}
                        </div>
                      )}
                    />

                    <Controller
                      control={form.control}
                      name={`azure_key.${index}.base_url`}
                      render={({ field, fieldState }) => (
                        <div className="space-y-2">
                          <label className="text-sm font-medium flex items-center gap-1">
                            Base URL
                            {/* <span className="text-red-500">*</span> */}
                          </label>
                          <Input
                            type="url"
                            placeholder="https://your-resource.openai.azure.com"
                            {...field}
                            aria-invalid={!!fieldState.error}
                            onChange={(e) => {
                              field.onChange(e);
                              form.trigger(`azure_key.${index}.base_url`);
                            }}
                          />
                          {fieldState.error && (
                            <p className="text-sm text-red-500">
                              {fieldState.error.message}
                            </p>
                          )}
                        </div>
                      )}
                    />

                    <Controller
                      control={form.control}
                      name={`azure_key.${index}.deployment_name`}
                      render={({ field, fieldState }) => (
                        <div className="space-y-2">
                          <label className="text-sm font-medium flex items-center gap-1">
                            Deployment Name
                            {/* <span className="text-red-500">*</span> */}
                          </label>
                          <Input
                            type="text"
                            placeholder="Enter deployment name"
                            {...field}
                            aria-invalid={!!fieldState.error}
                            onChange={(e) => {
                              field.onChange(e);
                              form.trigger(
                                `azure_key.${index}.deployment_name`
                              );
                            }}
                          />
                          {fieldState.error && (
                            <p className="text-sm text-red-500">
                              {fieldState.error.message}
                            </p>
                          )}
                        </div>
                      )}
                    />

                    <Controller
                      control={form.control}
                      name={`azure_key.${index}.api_key`}
                      render={({ field, fieldState }) => (
                        <PasswordInput
                          {...field}
                          value={field.value || ""}
                          onChange={(e) => {
                            field.onChange(e);
                            form.trigger(`azure_key.${index}.api_key`);
                          }}
                          label="API Key"
                          placeholder="Enter Azure API key"
                          isVisible={visibleAzureKeys.includes(index)}
                          onToggleVisibility={() => {
                            setVisibleAzureKeys((prev) =>
                              prev.includes(index)
                                ? prev.filter((i) => i !== index)
                                : [...prev, index]
                            );
                          }}
                          error={fieldState.error?.message}
                          rightElement={
                            <Button
                              type="button"
                              variant="default"
                              size="default"
                              disabled={
                                !isAzureConfigComplete({
                                  model_name: form.watch(
                                    `azure_key.${index}.model_name`
                                  ),
                                  base_url: form.watch(
                                    `azure_key.${index}.base_url`
                                  ),
                                  deployment_name: form.watch(
                                    `azure_key.${index}.deployment_name`
                                  ),
                                  api_key: form.watch(
                                    `azure_key.${index}.api_key`
                                  ),
                                }) || verifyingAzureIndexes.includes(index)
                              }
                              loading={verifyingAzureIndexes.includes(index)}
                              onClick={async () => {
                                const isValid = await form.trigger(
                                  `azure_key.${index}.api_key`
                                );
                                if (!isValid) return;
                                setVerifyingAzureIndexes((prev) => [
                                  ...prev,
                                  index,
                                ]);
                                try {
                                  const formValues = form.getValues();
                                  const currentAzureConfig =
                                    formValues.azure_key?.[index];
                                  await testLlmConfigMutation({
                                    azure_openai: {
                                      api_key: currentAzureConfig?.api_key
                                        ? encryptApiKey(
                                            currentAzureConfig?.api_key
                                          )
                                        : "",
                                      deployment_name:
                                        currentAzureConfig?.deployment_name ??
                                        "",
                                      base_url:
                                        currentAzureConfig?.base_url ?? "",
                                      name:
                                        currentAzureConfig?.model_name ?? "",
                                    },
                                  });
                                  setVerifiedAzureIndexes((prev) =>
                                    prev.includes(index)
                                      ? prev
                                      : [...prev, index]
                                  );
                                } catch {
                                  form.setError(`azure_key.${index}.api_key`, {
                                    type: "manual",
                                    message:
                                      "API key not valid. Please enter a valid API key.",
                                  });
                                } finally {
                                  setVerifyingAzureIndexes((prev) =>
                                    prev.filter((i) => i !== index)
                                  );
                                }
                              }}>
                              Verify
                            </Button>
                          }
                        />
                      )}
                    />
                  </div>
                </CardContent>
              </Card>
            ))}
          </CardContent>
        </Card>
      </form>
      <div className="flex justify-end mt-6">
        <Button
          type="submit"
          onClick={async () => {
            const isValid = await form.trigger();
            if (!isValid) return;

            // Check if any field has error
            const hasErrors = Object.keys(form.formState.errors).length > 0;
            if (hasErrors) return;
            // Check if API keys have been verified
            const formValues = form.getValues();
            let hasUnverifiedKeys = false;

            if (formValues.open_ai_key && !isOpenAIVerified) {
              hasUnverifiedKeys = true;
              form.setError("open_ai_key", {
                type: "manual",
                message: "Please verify your OpenAI API key before saving",
              });
            }
            if (formValues.google_key && !isGoogleVerified) {
              hasUnverifiedKeys = true;
              form.setError("google_key", {
                type: "manual",
                message: "Please verify your Google API key before saving",
              });
            }

            (formValues.azure_key ?? []).forEach((azureConfig, index) => {
              const isConfigComplete = isAzureConfigComplete(azureConfig);
              if (isConfigComplete && !verifiedAzureIndexes.includes(index)) {
                hasUnverifiedKeys = true;
                form.setError(`azure_key.${index}.api_key`, {
                  type: "manual",
                  message: "Please verify your Azure API key before saving",
                });
              }
            });

            if (hasUnverifiedKeys) {
              return;
            }

            form.handleSubmit(handleSubmit)();
          }}
          disabled={
            isPendingUpdateLlmConfig ||
            Object.keys(form.formState.errors).length > 0
          }
          loading={isPendingUpdateLlmConfig}>
          <Save className="h-4 w-4" />
          Save Change
        </Button>
      </div>
    </div>
  );
}
