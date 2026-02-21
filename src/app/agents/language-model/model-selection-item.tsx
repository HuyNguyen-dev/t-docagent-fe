"use client";

import React, { useEffect, useState } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { DetailLanguageModel, ErrorAzureLLM, ProviderLangueModel } from "@/types/agent";
import { useListAzureModel, useListLanguageModel } from "../hooks/use-agent";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { X } from "lucide-react";
import { PasswordInput } from "@/components/custom/password-input";

const ModelSelect: React.FC<{
  value: string
  onChange: (val: string) => void
  isFetching: boolean
  isCustom: boolean
  models: string[] | undefined
  placeholder: string
}> = ({ value, onChange, isFetching, models, placeholder, isCustom }) => {
  const effectiveValue =
    !isCustom && value && models && !models.includes(value) ? '' : value
  return (
    <Select value={effectiveValue} onValueChange={onChange}>
      <SelectTrigger className="w-full text-sm">
        <SelectValue
          placeholder={
            isFetching
              ? "Loading models..."
              : effectiveValue
                ? effectiveValue
                : placeholder
          }
        />
      </SelectTrigger>
      <SelectContent className="overflow-visible">
        {isFetching ? (
          <SelectItem value="loading" disabled>
            Loading models...
          </SelectItem>
        ) : models && models.length > 0 ? (
          models.map((m) => (
            <SelectItem key={m} value={m}>
              {m}
            </SelectItem>
          ))
        ) : (
          <SelectItem value="no-models" disabled>
            No models found
          </SelectItem>
        )}
      </SelectContent>
    </Select>
  )
}

// ---------------- CustomKeyFields ----------------
const CustomKeyFields: React.FC<{
  provider: ProviderLangueModel
  showPassword: boolean;
  azureCustomName: string
  setAzureCustomName: (v: string) => void
  setShowPassword: React.Dispatch<React.SetStateAction<boolean>>;
  onChange: {
    name: (v: string) => void
    base_url: (v: string) => void
    deployment_name: (v: string) => void
    api_key: (v: string) => void
  }
  error: ErrorAzureLLM
}> = ({ provider, onChange, error, showPassword, setShowPassword, setAzureCustomName, azureCustomName }) => {
  return (
    <div className="space-y-5">
      <Input
        value={azureCustomName || ""}
        onChange={(e) => setAzureCustomName(e.target.value)}
        placeholder="Enter Name"
      />
      <Input
        value={provider.model?.base_url || ""}
        onChange={(e) => onChange.base_url(e.target.value)}
        placeholder="Enter Base URL"
      />
      <Input
        value={provider.model?.deployment_name || ""}
        onChange={(e) => onChange.deployment_name(e.target.value)}
        aria-invalid={!!error.deploymentName}
        placeholder="Enter Deployment Name"
      />
      <PasswordInput
        placeholder="Enter API key"
        value={provider.model?.api_key || ""}
        onChange={onChange.api_key}
        isVisible={showPassword}
        onToggleVisibility={() => setShowPassword((prev) => !prev)}
        error={error.apiKey}
      />

    </div>
  )
}

// ---------------- Main Component ----------------
const ModelSelectionItem: React.FC<{
  selectedProvider: ProviderLangueModel
  selectedModel: string
  setSelectedModel: (model: string) => void
  setSelectedProvider: React.Dispatch<React.SetStateAction<ProviderLangueModel | null>>
  onConnect: () => void
  onBackToList: () => void
  isCustom: boolean
  azureCustomName: string
  setAzureCustomName: (v: string) => void
  setIsCustom: React.Dispatch<React.SetStateAction<boolean>>
  errorAzure: ErrorAzureLLM
  setErrorAzure: React.Dispatch<React.SetStateAction<ErrorAzureLLM>>
}> = ({
  selectedProvider,
  selectedModel,
  azureCustomName,
  isCustom,
  errorAzure,
  setAzureCustomName,
  setErrorAzure,
  setIsCustom,
  setSelectedModel,
  onConnect,
  onBackToList,
  setSelectedProvider,
}) => {
    const { dataListModel, isFetchingListModel } = useListLanguageModel(selectedProvider.id)
    const { dataListAzure, isFetchingAzureModel } = useListAzureModel()
    const isAzure = selectedProvider.id === "azure-openai"
    const [showPassword, setShowPassword] = useState<boolean>(false)

    type ModelKey = keyof Pick<DetailLanguageModel, "name" | "api_key" | "deployment_name" | "base_url">
    const updateProvider = (key: ModelKey, value: string) => {
      setSelectedProvider((prev) => {
        if (!prev) return prev;
        const currentModel: DetailLanguageModel = {
          provider: prev.model?.provider || selectedProvider.id,
          name: (isAzure && isCustom) ? azureCustomName : prev.model?.name as string,
          api_key: prev.model?.api_key || "",
          deployment_name: prev.model?.deployment_name || "",
          base_url: prev.model?.base_url || "",
          api_version: prev.model?.api_version,
        };
        return {
          ...prev,
          model: {
            ...currentModel,
            [key]: value,
          },
        };
      });
      setErrorAzure((e) => {
        const newError = { ...e };
        if (key === "base_url") newError.baseURL = value ? "" : "Base URL is required";
        if (key === "deployment_name") newError.deploymentName = value ? "" : "Deployment Name is required";
        if (key === "api_key") newError.apiKey = value ? "" : "API Key is required";
        return newError;
      });
    };

    const handleChange = {
      name: (v: string) => updateProvider("name", v),
      base_url: (v: string) => updateProvider("base_url", v),
      deployment_name: (v: string) => updateProvider("deployment_name", v),
      api_key: (v: string) => updateProvider("api_key", v),
    };

    // --- Auto select "custom" ---
    useEffect(() => {
      if (isCustom) {
        if (selectedProvider.model?.name) {
          setSelectedModel(selectedProvider.model?.name)
        }
      }
      /* eslint-disable react-hooks/exhaustive-deps */
    }, [isCustom, selectedProvider.model?.name, selectedModel])
    const effectValue =
      !isCustom && selectedModel && dataListAzure && !dataListAzure.includes(selectedModel)
        ? ""
        : selectedModel ?? ""
    return (
      <div className="flex items-start justify-center border border-blue-200 rounded-xl" onClick={onBackToList}>
        <div className="bg-white rounded-xl p-4 w-full" onClick={(e) => e.stopPropagation()}>
          {/* Header */}
          <div className="flex items-start justify-between mb-2">
            <div className="flex items-center">
              <Image src={selectedProvider.icon} alt="Agent logo" height={24} width={24} priority />
              <p className="pl-2 text-base font-medium">{selectedProvider.name}</p>
            </div>
            <button
              className="ml-2 p-1 hover:bg-gray-100 rounded"
              onClick={onBackToList}
              aria-label="Close"
              title="Close"
            >
              <X className="w-4 h-4 text-gray-500" />
            </button>
          </div>

          {/* Toggle Custom */}
          <div className="flex items-center gap-3 mb-5">
            <Checkbox id="terms" checked={isCustom} onCheckedChange={(c) => setIsCustom(!!c)} />
            <Label htmlFor="terms">Use custom key</Label>
          </div>

          {/* Content */}
          {isAzure ? (
            isCustom ? (
              <CustomKeyFields showPassword={showPassword}
                setShowPassword={setShowPassword}
                provider={selectedProvider}
                onChange={handleChange}
                setAzureCustomName={setAzureCustomName}
                azureCustomName={azureCustomName}
                error={errorAzure} />
            ) : (
              <ModelSelect
                value={isCustom ? (azureCustomName) : (selectedModel || selectedProvider?.selectedModel || "")}
                onChange={setSelectedModel}
                isFetching={isFetchingAzureModel}
                isCustom={isCustom}
                models={dataListAzure}
                placeholder={`Select ${selectedProvider.name} Model`}
              />
            )
          ) : (
            <>
              <ModelSelect
                value={selectedModel || selectedProvider?.selectedModel || ""}
                onChange={setSelectedModel}
                isFetching={isFetchingListModel}
                isCustom={isCustom}
                models={dataListModel}
                placeholder={`Select ${selectedProvider.name} Model`}
              />
              {isCustom && (
                <div className="mt-4">
                  <PasswordInput
                    placeholder="Enter API key"
                    value={selectedProvider.model?.api_key || ""}
                    onChange={handleChange.api_key}
                    isVisible={showPassword}
                    onToggleVisibility={() => setShowPassword((prev) => !prev)}
                    error={errorAzure.apiKey}
                  />

                </div>
              )}
            </>
          )}

          {/* Footer */}
          <div className="flex justify-end mt-5">
            <Button
              size="sm"
              className={`
              dark:disabled:bg-[#666]
              dark:disabled:text-white/70
            `}
              onClick={onConnect}
              disabled={
                isAzure
                  ? isCustom
                    ? !(selectedProvider.model?.base_url && selectedProvider.model?.deployment_name && selectedProvider.model?.api_key)
                    : !effectValue
                  : !selectedModel
              }
            >
              Confirm
            </Button>
          </div>
        </div>
      </div>
    )
  }

export default ModelSelectionItem