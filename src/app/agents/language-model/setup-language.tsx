"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ProviderLangueModel, SetupLanguageDialogProps } from "@/types/agent";
import { TruncatedText } from "@/components/custom/truncated_text";
import { STATUS_CHAT } from "@/constants";
import ModelSelectionItem from "./model-selection-item";

const SetupLanguageDialog: React.FC<SetupLanguageDialogProps> = ({
  dataLanguages,
  onChangeProviders,
  isCustom,
  setIsCustom,
  errorAzure,
  setErrorAzure
}) => {
  const [selectedProvider, setSelectedProvider] =
    useState<ProviderLangueModel | null>(null);
  const [isShowSetupLanguage, setIsShowSetupLanguage] =
    useState<boolean>(false);
  const [selectedModel, setSelectedModel] = useState<string>("");
  const [azureCustomName, setAzureCustomName] = useState<string>("");

  // Reset custom mode when modal is closed
  useEffect(() => {
    if (!isShowSetupLanguage) {
      setIsCustom(false);
      setSelectedModel("");
    }
    /* eslint-disable react-hooks/exhaustive-deps */
  }, [isShowSetupLanguage]);

  const handleProviderClick = (provider: ProviderLangueModel) => {
    setSelectedProvider(provider);
    if (provider.id === "azure-openai") {
      if (provider.model?.name && provider.model?.api_key) {
        setIsCustom(true);
        setSelectedModel(provider.model.name);
        setAzureCustomName(provider.model.name)
      } else {
        setIsCustom(false);
        setSelectedModel(provider.selectedModel || "");
      }
    } else {
      setIsCustom(!!provider.model?.api_key);
    }
    setSelectedModel("");
    setIsShowSetupLanguage(true);
  };

  const handleClickCheck = (id: string, value: boolean) => {
    onChangeProviders((prev) =>
      prev.map((p) => ({
        ...p,
        isCheck: p.id === id ? value : false,
      }))
    );
  };

  const handleConnect = () => {
    if (!selectedProvider || !selectedModel) return;
    const updatedProvider = (selectedProvider.id === "azure-openai" && !isCustom) ? {
      ...selectedProvider,
      model: {
        provider: selectedProvider.id,
        name: selectedModel,
        api_key: '',
        base_url: '',
        deployment_name: '',
      },
    } : {
      ...selectedProvider,
      model: {
        provider: selectedProvider.id,
        name: (selectedProvider.id === "azure-openai" && isCustom) ? azureCustomName : selectedModel,
        api_key: isCustom ? selectedProvider.model?.api_key : '',
        base_url: isCustom ? selectedProvider.model?.base_url : '',
        deployment_name: isCustom ? selectedProvider.model?.deployment_name : '',
      },
    }
    onChangeProviders((prev) =>
      prev.map((p) =>
        p.id === updatedProvider.id
          ? {
            ...p,
            ...updatedProvider,
            status: STATUS_CHAT.CONNECTED,
            isCheck: true,
            selectedModel,
          }
          : { ...p, isCheck: false }
      )
    );
    setSelectedProvider(null);
    setIsShowSetupLanguage(false);
    setSelectedModel("");
    setAzureCustomName("")
  };

  const handleBackToList = () => {
    setSelectedProvider(null);
    setIsShowSetupLanguage(false);
    setSelectedModel("");
  };
  return (
    <>
      {!isShowSetupLanguage ? (
        <div className="grid lg:grid-cols-1 xl:grid-cols-2 2xl:grid-cols-3 sm:grid-cols-1 md:grid-cols-1 gap-8 flex-wrap">
          {dataLanguages.map((item) => (
            <div
              key={item.id}
              className="relative  w-full border rounded-xl transition-all duration-200 cursor-pointer hover:border-blue-400  bg-white"
              onClick={() => handleProviderClick(item)}
            >
              <div className="flex px-4 py-3 items-center justify-between">
                <div className="flex items-center space-x-4">
                  <Image
                    src={item.icon}
                    alt={`${item.name} logo`}
                    height={40}
                    width={40}
                    className="dark:invert"
                    priority
                  />
                  <div>
                    <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                      {item.name}
                    </h3>
                    <div className="text-base">
                      <TruncatedText text={item.model?.name || ""} />
                    </div>
                  </div>
                </div>
                <div className="ml-4  items-center space-x-3">
                  {item.status === "setup" ? (
                    <Button className="h-7">Setup</Button>
                  ) : (
                    <Input
                      type="checkbox"
                      checked={item.status === "connected" && item.isCheck}
                      onClick={(e) => e.stopPropagation()}
                      onChange={(e) =>
                        handleClickCheck(item.id, e.target.checked)
                      }
                      className="size-4 cursor-pointer"
                    />
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        selectedProvider &&
        selectedProvider.id && (
          <ModelSelectionItem
            key={selectedProvider.id}
            selectedProvider={selectedProvider}
            selectedModel={selectedModel}
            azureCustomName={azureCustomName}
            setSelectedModel={setSelectedModel}
            setAzureCustomName={setAzureCustomName}
            setSelectedProvider={setSelectedProvider}
            onConnect={handleConnect}
            onBackToList={handleBackToList}
            isCustom={isCustom}
            setIsCustom={setIsCustom}
            errorAzure={errorAzure}
            setErrorAzure={setErrorAzure}
          />
        )
      )}
    </>
  );
};

export default SetupLanguageDialog;
