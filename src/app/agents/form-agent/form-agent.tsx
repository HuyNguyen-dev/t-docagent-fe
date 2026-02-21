/* eslint-disable react-hooks/exhaustive-deps */
"use client";

import React, {
  FunctionComponent,
  useEffect,
  useState,
  useRef,
  useMemo,
} from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Plus,
  ExternalLink,
  ChevronDown,
  ChevronsRight,
  Download,
  Laptop,
  MessageSquare,
  Loader2Icon,
} from "lucide-react";
import { Icon } from "@/components/ui/icon";
import CreateRunBookModal from "../run-book/run-book";
import {
  ActionAgent,
  ActionAgentToolItem,
  ActionPackagesAgentItem,
  AgentInfo,
  AgentWorkItem,
  CreateAgentRequest,
  DialogStateShowNotification,
  ErrorAzureLLM,
  FormAgentProps,
  ProviderLangueModel,
  AdvancedOption,
} from "@/types/agent";
import SetupLanguageModel from "../language-model/setup-language";
import AdvancedOptionDetail from "./advanced-option";
import DeployAgentAction from "./action/deploy-agent-action";
import { capitalizeFirstLetter } from "@/utils/format-text";
import { marked } from "marked";
import UploadNotification from "../run-book/components/upload-notification";
import useDocumentTypeAgent from "../hooks/use-agent";
import { formatDateToReadable } from "@/utils/format-date";
import {
  FILE_EXTENSION_MD,
  LABEL_AGENT,
  MIME_TYPES,
  STATUS_CHAT,
  VERSION_DEFAULT,
} from "@/constants";
import { decryptApiKey, encryptApiKey } from "@/utils/crypto";
import { htmlToMarkdown } from "@/utils/format-mark-down";

const FormAgent: FunctionComponent<FormAgentProps> = ({
  dataAgent,
  onSaveAgent,
  btnLabel,
  isLoading,
  id,
}) => {
  const [showCreateRunBookModal, setShowCreateRunBookModal] =
    useState<boolean>(false);
  const [dataDetailAgent, setDataDetailAgent] = useState<AgentInfo>(dataAgent);
  const [showAdvanced, setShowAdvanced] = useState<boolean>(false);
  const [isValidateLanguage, setIsValidateLanguage] = useState<boolean>(false);
  const [isValidateAction, setIsValidateAction] = useState<boolean>(false);
  const [nameError, setNameError] = useState<string>("");
  const [descriptionError, setDescriptionError] = useState<string>("");
  const [isCustomLLM, setIsCustomLLM] = useState<boolean>(false);
  const [errorAzure, setErrorAzure] = useState<ErrorAzureLLM>({
    baseURL: '', deploymentName: '', apiKey: ''
  })
  const [advancedOptions, setAdvancedOptions] = useState<AdvancedOption>(
    dataDetailAgent.advanced_options ?? {
      reasoning: 'disabled',
      architecture: 'ReAct',
      kb_names: []
    }
  );
  const { dataDocumentType } = useDocumentTypeAgent();
  const [dataActions, setDataActions] = useState<ActionAgent[]>([]);
  const [dataActionById, setDataActionById] = useState<
    ActionPackagesAgentItem[]
  >([]);

  const [dialogUploadFileState, setDialogUploadFileState] =
    useState<DialogStateShowNotification>(null);
  // Add ref for import input
  const importInputRef = useRef<HTMLInputElement>(null);

  const handleInputChange = (field: string, value: string) => {
    // Validate character limits
    if (field === "name") {
      if (value.length > 100) {
        setNameError(`Name cannot exceed 100 characters`);
      } else {
        setNameError("");
      }
    } else if (field === "description") {
      if (value.length > 500) {
        setDescriptionError(`Description cannot exceed 500 characters`);
      } else {
        setDescriptionError("");
      }
    }

    setDataDetailAgent((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const [providers, setProviders] = useState<ProviderLangueModel[]>([
    {
      id: "openai",
      name: "OpenAI",
      icon: "/images/open-ai.svg",
      status: "setup",
      isCheck: false,
      color: "emerald",
    },
    {
      id: "azure-openai",
      name: "Azure",
      icon: "/images/azure.svg",
      status: "setup",
      isCheck: false,
      color: "blue",
    },
    {
      id: "googleai",
      name: "GoogleAI",
      icon: "/images/gemini.svg",
      status: "setup",
      isCheck: false,
      color: "orange",
    },
  ]);
  useEffect(() => {
    if (
      dataDetailAgent &&
      dataDetailAgent.selectedLLM
    ) {
      setProviders((prev) =>
        prev.map((provider) =>
          provider.id === dataDetailAgent.selectedLLM
            ? {
              ...provider,
              isCheck: true,
              selectedModel: dataDetailAgent.detailLLM,
              model: dataDetailAgent.model ? {
                ...dataDetailAgent.model,
                api_key: dataDetailAgent.model.api_key
                  && decryptApiKey(dataDetailAgent.model.api_key ?? "")
              } : undefined,
              status: STATUS_CHAT.CONNECTED,
            }
            : { ...provider, isCheck: false }
        )
      );
    }
    if (dataDetailAgent && dataDetailAgent.dataAction) {
      setDataActionById(dataDetailAgent.dataAction);
    }
  }, [dataAgent, dataDetailAgent]);

  useEffect(() => {
    setIsValidateLanguage(
      providers.some(
        (provider) =>
          provider.status === STATUS_CHAT.CONNECTED && provider.isCheck === true
      )
    );
  }, [providers]);

  const handleSaveFormDialog = async () => {
    const simplifiedActions: ActionAgentToolItem[] = dataActions.map(
      (action) => ({
        id: action.id!,
        version: action.version!,
        action_selected: (action.tools ?? [])
          .filter((tool) => tool.checked)
          .map((tool) => tool.name),
      })
    );
    const selected = providers.find((p) => p.isCheck);
    if (!selected || !selected.selectedModel) return;
    const data: CreateAgentRequest = {
      name: dataDetailAgent.name,
      description: dataDetailAgent.description,
      dt_id: dataDetailAgent.documentType,
      type: dataDetailAgent.type
        ? dataDetailAgent.type === LABEL_AGENT.TYPE_WORKER
          ? LABEL_AGENT.WORKER
          : LABEL_AGENT.CONVERSATION
        : "",
      run_book: {
        prompt: await htmlToMarkdown(dataDetailAgent.contentHTML ?? ""),
        version: VERSION_DEFAULT,
        created_at: dataDetailAgent.lastTime,
      },
      action_packages: simplifiedActions || [],
      model: {
        provider: selected.id,
        name: selected.model?.name || '',
        api_key: selected.model?.api_key && encryptApiKey(selected.model?.api_key ?? ""),
        deployment_name: selected.model?.deployment_name,
        base_url: selected.model?.base_url,
      },
      advanced_options: {
        architecture: advancedOptions.architecture,
        reasoning: advancedOptions.reasoning,
        kb_names: advancedOptions.kb_names || []
      }
    };
    onSaveAgent(data);
  };

  const handleSaveFileRunBook = (value: string) => {
    setDataDetailAgent((prev) => ({
      ...prev,
      lastTime: new Date().toISOString(),
      contentHTML: value,
    }));
    // setShowCreateRunBookModal(false);
  };

  const handleCloseDialog = () => {
    setDialogUploadFileState(null);
  };

  const isContentReallyEmpty = (content: string): boolean => {
    if (!content || content.trim() === "") return true;

    const textOnly = content
      .replace(/<[^>]*>/g, "")
      .replace(/&nbsp;/g, " ")
      .replace(/\s+/g, " ")
      .trim();

    return textOnly === "";
  };

  // Improved import runbook functionality
  const handleImportRunbook = async (
    event: React.ChangeEvent<HTMLInputElement>
  ): Promise<void> => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();

    reader.onload = async (e) => {
      try {
        const rawContent = e.target?.result as string;

        if (
          !rawContent ||
          !rawContent.trim() ||
          isContentReallyEmpty(rawContent)
        ) {
          setDialogUploadFileState({
            type: STATUS_CHAT.ERROR,
            message: "The file is empty. Please upload a file with content.",
            fileName: file.name,
          });
          return;
        }

        let processedContent = "";
        let success = false;

        if (file.type === MIME_TYPES.JSON) {
          const data = JSON.parse(rawContent);

          if (data?.json && typeof data.json === MIME_TYPES.OBJECT) {
            processedContent = JSON.stringify(data.json, null, 2);
            success = true;
          } else if (data?.html && typeof data.html === MIME_TYPES.STRING) {
            processedContent = data.html;
            success = true;
          } else if (typeof data === MIME_TYPES.OBJECT) {
            processedContent = JSON.stringify(data, null, 2);
            success = true;
          }
        } else if (file.type === MIME_TYPES.HTML) {
          processedContent = rawContent;
          success = true;
        } else if (file.type === MIME_TYPES.PLAIN) {
          processedContent = `<p>${rawContent
            .replace(/\n\s*\n/g, "</p><p>")
            .replace(/\n/g, "<br>")}</p>`;
          success = true;
        } else if (file.name.endsWith(FILE_EXTENSION_MD)) {
          try {
            const result = marked(rawContent);
            processedContent = typeof result === 'string' ? result : await result;
            success = true;
          } catch (markdownError) {
            console.error("Markdown parsing error:", markdownError);
            setDialogUploadFileState({
              type: STATUS_CHAT.ERROR,
              message: "Error parsing markdown file. Please check the file format.",
              fileName: file.name,
            });
            return;
          }
        }

        if (success && processedContent.trim()) {
          setDataDetailAgent((prev) => ({
            ...prev,
            contentHTML: processedContent,
            lastTime: new Date().toISOString(),
          }));
        } else {
          setDialogUploadFileState({
            type: STATUS_CHAT.ERROR,
            message: "Unsupported file format or the file has no content.",
            fileName: file.name,
          });
        }
      } catch (error) {
        console.error("Import error:", error);
        setDialogUploadFileState({
          type: STATUS_CHAT.ERROR,
          message: "Error importing file. Please check the file format.",
          fileName: file.name,
        });
      }
    };

    reader.onerror = () => {
      setDialogUploadFileState({
        type: STATUS_CHAT.ERROR,
        message: "Error reading file. Please try again.",
        fileName: file.name,
      });
    };

    reader.readAsText(file);
    event.target.value = "";
  };

  const isButtonDisabled = useMemo(() => {
    const { description, name, type, documentType, contentHTML } =
      dataDetailAgent;

    return (
      !description ||
      !name ||
      (type === LABEL_AGENT.TYPE_WORKER && !documentType) ||
      !(contentHTML || id) ||
      !isValidateLanguage ||
      !!nameError ||
      !!descriptionError ||
      name?.length > 100 ||
      description?.length > 500
    );
  }, [
    dataDetailAgent.description,
    dataDetailAgent.name,
    dataDetailAgent.type,
    dataDetailAgent.documentType,
    dataDetailAgent.contentHTML,
    id,
    isValidateLanguage,
    nameError,
    descriptionError,
  ]);
  return (
    <div className="h-[calc(80vh-60px)] overflow-y-auto px-10 xl:px-10 lg:px-5 min-h-0 scrollbar-gutter-stable">
      <div className="space-y-0">
        <div
          className="absolute xl:left-21 top-17 w-0.5 lg:left-16 lg:top-17 bg-gray-300 dark:bg-gray-800 h-[calc(100%-140px)]"></div>

        {/* Import status notification */}
        {dialogUploadFileState && (
          <UploadNotification
            dialog={dialogUploadFileState}
            onClose={handleCloseDialog}
          />
        )}

        {/* Hidden import input */}
        <input
          ref={importInputRef}
          type="file"
          accept=".html,.txt,.md,.json,text/html,text/plain,application/json"
          aria-label="Import runbook file"
          title="Import runbook file"
          onChange={handleImportRunbook}
          className="hidden"
        />
        {/* Step 1: Name */}
        <div className="pl-8 relative flex items-start pb-5 pt-1 border-gray-100">
          <div className="flex items-center w-56 flex-shrink-0">
            <div
              className={`relative z-10 flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center font-bold text-xs mr-3 ${dataDetailAgent.name
                ? "bg-primary text-white "
                : "border bg-white"
                }`}>
              1
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 text-sm">Name</h3>
              <p className="text-xs text-gray-500">Name your agent</p>
            </div>
          </div>
          <div className="flex-1 min-w-0">
            <Input
              value={dataDetailAgent.name}
              onChange={(e) => handleInputChange("name", e.target.value)}
              aria-invalid={!!nameError}
              placeholder="Choose a clear, descriptive name"
            />
            <div className="flex justify-between items-center">
              <div>
                {nameError && (
                  <span className="text-sm text-red-500">{nameError}</span>
                )}
              </div>
            </div>
          </div>
          <div className="flex items-center mt-1 ml-4">
            <div className="flex items-center px-2 py-1 bg-gray-100 rounded-md">
              <Icon
                icon={
                  dataDetailAgent.type === "worker"
                    ? ChevronsRight
                    : MessageSquare
                }
                className="h-5 w-5 text-gray-500"
              />
              <span className="text-xs ml-2 text-gray-500 font-medium">
                {capitalizeFirstLetter(dataDetailAgent.type)}
              </span>
            </div>
          </div>
        </div>

        {/* Step 2: Description */}
        <div className="pl-8 relative flex items-start py-5 border-gray-100">
          <div className="flex items-start w-56 flex-shrink-0">
            <div
              className={`relative z-10 flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center font-bold text-xs mr-3 mt-1 ${dataDetailAgent.description
                ? "bg-primary text-white"
                : "border bg-white"
                }`}>
              2
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 text-sm">
                Description
              </h3>
              <p className="text-xs text-gray-500">
                Describe your agent&apos;s purpose
              </p>
            </div>
          </div>
          <div className="flex-1 min-w-0">
            <Textarea
              value={dataDetailAgent.description}
              onChange={(e) => handleInputChange("description", e.target.value)}
              aria-invalid={!!descriptionError}
              placeholder="Briefly describe the work this agent performs. This does not a affect their behavior."
            />
            <div className="flex justify-between items-center">
              <div>
                {descriptionError && (
                  <span className="text-sm text-red-500">
                    {descriptionError}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Step 3: Document Type */}
        {dataDetailAgent.type === "worker" && (
          <div className="pl-8 relative flex items-center py-5 border-gray-100">
            <div className="flex items-center w-56 flex-shrink-0">
              <div
                className={`relative z-10 flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center font-bold text-xs mr-3 ${dataDetailAgent.documentType
                  ? "bg-primary text-white"
                  : "border bg-white"
                  }`}>
                3
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 text-sm">
                  Document Type
                </h3>
                <p className="text-xs text-gray-500">Select document type</p>
              </div>
            </div>
            <div className="flex-1 min-w-0">
              <Select
                value={dataDetailAgent.documentType}
                onValueChange={(value) =>
                  handleInputChange("documentType", value)
                }>
                <SelectTrigger className="w-full text-sm">
                  <SelectValue placeholder="Select Document Type" />
                </SelectTrigger>
                <SelectContent className="overflow-visible">
                  {Array.isArray(dataDocumentType) &&
                    dataDocumentType.map(({ id, name }: AgentWorkItem) => (
                      <SelectItem key={id} value={id}>
                        {name}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        )}

        {/* Step 4: Runbook */}
        <div className="pl-8 relative flex items-center py-5 border-gray-100">
          <div className="flex items-center w-56 flex-shrink-0">
            <div
              className={`relative z-10 flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center font-bold text-xs mr-3 ${dataDetailAgent.contentHTML || id
                ? "bg-primary text-white"
                : "border bg-white"
                }`}>
              {dataDetailAgent.type === LABEL_AGENT.TYPE_WORKER ? "4" : "3"}
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 text-sm">Runbook</h3>
              <p className="text-xs text-gray-500">Explain your work</p>
            </div>
          </div>
          <div className="flex-1 min-w-0">
            {!(dataDetailAgent.contentHTML || id) ? (
              <div className="flex items-center gap-2">
                <Button
                  onClick={() => {
                    setShowCreateRunBookModal(true);
                  }}
                  className="text-white px-3 py-2 text-sm font-normal flex items-center gap-2">
                  <Plus className="w-3 h-3" />
                  Create Runbook
                  <ExternalLink className="w-3 h-3" />
                </Button>
                <Button
                  variant="outline"
                  onClick={() => importInputRef.current?.click()}
                  className="px-3 py-2 text-sm font-normal flex items-center gap-2 hover:bg-gray-50 transition-colors border-gray-300">
                  Import Runbook
                  <Download className="w-3 h-3 mr-2" />
                </Button>
              </div>
            ) : (
              <div className="flex items-center">
                <Button
                  onClick={() => {
                    setShowCreateRunBookModal(true);
                  }}
                  className="text-white px-3 py-2 text-sm font-medium flex items-center">
                  Open in Runbook Editor
                  <ExternalLink className="w-3 h-3 ml-2" />
                </Button>
                <span className="pl-6 text-xs text-gray-400">
                  Last Updated: {dataDetailAgent.lastTime ? formatDateToReadable(dataDetailAgent.lastTime) : ''}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Step 5: Large Language Model */}
        <div className="pl-8 relative flex items-start py-5 border-gray-100">
          <div className="flex items-start w-56 flex-shrink-0">
            <div
              className={`relative flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center font-bold text-xs mr-3 mt-1 ${isValidateLanguage ? "bg-primary text-white" : "border bg-white"
                }`}>
              {dataDetailAgent.type === LABEL_AGENT.TYPE_WORKER ? "5" : "4"}
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 text-sm">
                Large Language Model
              </h3>
              <p className="text-xs text-gray-500">Select the LLM</p>
            </div>
          </div>
          <div className="flex-1 min-w-0">
            <SetupLanguageModel
              dataLanguages={providers}
              onChangeProviders={setProviders}
              isCustom={isCustomLLM}
              setIsCustom={setIsCustomLLM}
              errorAzure={errorAzure}
              setErrorAzure={setErrorAzure}

            />
          </div>
        </div>

        {/* Step 6: Actions */}
        <div className="pl-8 relative flex items-center py-5 border-gray-100">
          <div className="flex items-center w-56 flex-shrink-0">
            <div
              className={`relative flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center font-bold text-xs mr-3 ${isValidateAction ? "bg-primary text-white" : "border bg-white"
                }`}>
              {dataDetailAgent.type === LABEL_AGENT.TYPE_WORKER ? "6" : "5"}
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 text-sm">
                Actions (Optional)
              </h3>
              <p className="text-xs text-gray-500">Select required actions</p>
            </div>
          </div>
          <div className="flex-1 min-w-0">
            <DeployAgentAction
              setIsValidateAction={setIsValidateAction}
              setDataActions={setDataActions}
              dataActionDetail={dataActionById}
            />
          </div>
        </div>

        {/* Advanced Options */}
        <div className="relative flex items-center justify-between">
          <div className="flex items-center w-56 flex-shrink-0"></div>
          <div className="flex-1 flex justify-center">
            <Button
              variant="ghost"
              onClick={() => setShowAdvanced(!showAdvanced)}
              className="mb-4 text-gray-700 hover:text-gray-900 text-xs">
              Advanced Options
              <ChevronDown
                className={`w-3 h-3 ml-2 transition-transform ${showAdvanced ? "rotate-180" : ""
                  }`}
              />
            </Button>
          </div>
        </div>
        {showAdvanced && <AdvancedOptionDetail
          version={dataDetailAgent.version}
          dataAdvancedOption={dataDetailAgent.advanced_options}
          onAdvancedOptionChange={setAdvancedOptions}
          advancedOptions={advancedOptions}
        />}
        <div className="absolute bottom-10 flex items-center justify-between">
          <div className=" items-center w-56 flex-shrink-0">
            <Button
              variant="default"
              disabled={isButtonDisabled || isLoading}
              onClick={handleSaveFormDialog}
              className="px-6 py-2">
              {btnLabel}
              {isLoading && (
                <Loader2Icon size={16} className="animate-spin block mx-auto"
                  style={{ transformOrigin: "50% 50%" }} />
              )}
            </Button>
            {btnLabel === "Deploy" && (
              <p className="flex py-1 px-2 text-gray-400">
                Locally On <Laptop className="pl-1" />
              </p>
            )}
          </div>
        </div>
      </div>
      <CreateRunBookModal
        openModal={showCreateRunBookModal}
        onOpenChange={setShowCreateRunBookModal}
        onClose={() => {
          setShowCreateRunBookModal(false);
        }}
        initialContent={dataDetailAgent.contentHTML}
        onSave={handleSaveFileRunBook}
        idAgent={id}
      />
    </div>
  );
};

export default FormAgent;
