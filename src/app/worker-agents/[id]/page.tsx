"use client";

import React, { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Icon } from "@/components/ui/icon";
import Image from "next/image";
import {
  X,
  Plus,
  Info,
  ChevronRight,
  SquareArrowOutUpRight,
  Ellipsis,
  CircleHelp,
  Search,
  MoreHorizontal,
  Pencil,
  BadgeAlert,
  Trash,
  Loader2,
  Zap,
  RefreshCcw,
  ChevronsDown,
  Download,
  PanelsTopLeft,
} from "lucide-react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
} from "@radix-ui/react-popover";
import SearchDocumentDialog from "./dialog-search-document";
import MainContent from "./main-content-payment";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  useAgentActionConnect,
  useAgentConversation,
  useCreateConversation,
  useDeleteConversationById,
  useUpdateName,
} from "./hooks/use-worker-agent";
import { TruncatedText } from "@/components/custom/truncated_text";
import { useParams, usePathname } from "next/navigation";
import {
  AgentInfo,
  AgentWorkItem,
  CreateConversationRequest,
} from "@/types/agent";
import { Skeleton } from "@/components/ui/skeleton";
import { DATE_FORMAT, LABEL_AGENT, META_DATA, RESPONSE_XL } from "@/constants";
import { cn } from "@/lib/utils";
import LoadingContent from "@/components/custom/loading-content";
import CreateRunBookModal from "@/app/agents/run-book/run-book";
import { useAgentById } from "@/app/agents/hooks/use-agent";
import EditAgentOptionDialog from "@/app/agents/edit-agent-option";
import { getProviderIcon } from "@/utils/format-text";
import { ActionServiceListResponse } from "@/types/actions";
import { useSidebar } from "@/components/ui/sidebar";
import { getFileIcon } from "@/utils/helper-file";
import { formatDate } from "@/utils/format-date";
import { useDownloadFileConversation, useListFileConversation } from "@/app/conversational-agents/[id]/hooks/use-convesation-agent";
import DialogConfirm from "@/components/custom/dialog-confirm";
import DashboardWorker from "./dashboard";

export default function WorkerAgentsDetail() {
  const [rightTab, setRightTab] = useState("configuration");
  const [openDialog, setOpenDialog] = useState<boolean>(false);
  const [searchWorkItem, setSearchWorkItem] = useState<string>("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [openRunBook, setOpenRunBook] = useState<boolean>(false);
  const [showRightPanel, setShowRightPanel] = useState<boolean>(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isDataLoaded, setIsDataLoaded] = useState<boolean>(false);
  const [, setIsLoadingCreate] = useState<boolean>(false);
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);
  const [showWelCome, setShowWelCome] = useState<boolean>(false);
  const [openPopoverId, setOpenPopoverId] = useState<string | null>(null);
  const [hasAutoSelected, setHasAutoSelected] = useState<boolean>(false);
  const [selectedFiles, setSelectedFiles] = useState<string[]>([]);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [typingByConversationId, setTypingByConversationId] = useState<
    Record<string, boolean>
  >({});
  const [isDownload, setIsDownload] = useState<boolean>(false);
  const [valueFile, setValueFile] = useState({
    name: "", download_uri: ""
  })
  const [justCreatedIds, setJustCreatedIds] = useState<string[]>([]);
  const [isAction, setIsAction] = useState<boolean>(false);
  const params = useParams();
  const id_agt = params.id as string;
  const {
    data: dataAgent,
    isLoadingAgentById,
    isFetchingAgentById,
  } = useAgentById(id_agt);
  const [showEditModal, setShowEditModal] = useState<boolean>(false);
  const { deleteConversationMutate, isDeleteConversation } =
    useDeleteConversationById(id_agt);
  const { isSuccess, editNameMutate } = useUpdateName(id_agt);
  const { downloadFileMutate, isDownloadFile } = useDownloadFileConversation()
  const { createConversationMutate } = useCreateConversation({
    agent_id: String(id_agt),
  });
  const { listFile, isLoading } = useListFileConversation({
    conv_id: rightTab === "files" && selectedId ? String(selectedId) : ""
  });
  const { dataAction, isFetchingActionById, isLoadingActionById } =
    useAgentActionConnect(id_agt, isAction, () => {
      setIsAction(false);
    });
  const {
    data,
    fetchNextPage,
    hasNextPage,
    isLoadingConversation,
    isFetchingNextPage,
    totalItems,
  } = useAgentConversation({
    page: META_DATA.DEFAULT_PAGE,
    pageSize: META_DATA.DEFAULT_VIEW_MORE_SIZE,
    q: searchWorkItem,
    agent_id: dataAgent?.id,
    agent_type: dataAgent?.type,
  });
  useEffect(() => {
    if (isSuccess) {
      setEditingId(null);
    }
  }, [isSuccess]);
  useEffect(() => {
    if (!data || data.length === 0) {
      setSelectedId(null);
      setHasAutoSelected(false);
      return;
    }
    if (justCreatedIds.length > 0) {
      const found = data.find((x) => justCreatedIds.includes(x.id));
      if (found) {
        setSelectedId(found.id);
        setJustCreatedIds([]);
        setHasAutoSelected(true);
        return;
      }
    }
    // if (!hasAutoSelected && selectedId == null) {
    //   setSelectedId(data[0].id);
    //   setHasAutoSelected(true);
    // }
  }, [data, justCreatedIds, selectedId, hasAutoSelected]);
  const toggleExpand = (index: number) => {
    setExpandedIndex((prev) => (prev === index ? null : index));
  };
  const handleCreateWorkItem = (req: CreateConversationRequest) => {
    createConversationMutate(req)
      .then((r) => {
        if (Array.isArray(r?.data) && r.data.length > 0) {
          setJustCreatedIds(r.data);
        }
      })
      .finally(() => {
        setOpenDialog(false);
      });
  };
  const [formDataAgent, setFormDataAgent] = useState<AgentInfo>({
    type: "",
    name: "",
    description: "",
    documentType: "",
    selectedLLM: "",
    detailLLM: "",
    contentHTML: "",
    lastTime: "",
    dataAction: [],
    versionRunBook: "",
  });

  useEffect(() => {
    if (dataAgent && !isDataLoaded) {
      setFormDataAgent((prev) => ({
        ...prev,
        type:
          dataAgent.type === LABEL_AGENT.WORKER
            ? LABEL_AGENT.TYPE_WORKER
            : LABEL_AGENT.TYPE_CONVERSATION,
        name: dataAgent.name ?? "",
        lastTime: dataAgent.created_at,
        description: dataAgent.description,
        documentType: dataAgent.dt_id,
        selectedLLM: dataAgent.model.provider,
        detailLLM: dataAgent.model.name,
        dataAction:
          dataAgent.action_packages?.map((item) => ({
            ...item,
            action_selected: item.action_selected ?? [],
          })) ?? [],
        versionRunBook: dataAgent.run_book.version,
        contentHTML: "",
      }));
      setIsDataLoaded(true);
    }
  }, [dataAgent, isDataLoaded]);
  const [dataDetailAgent, setDataDetailAgent] =
    useState<AgentInfo>(formDataAgent);
  const handleSaveFileRunBook = (value: string) => {
    setDataDetailAgent((prev) => ({
      ...prev,
      lastTime: new Date().toISOString(),
      contentHTML: value,
    }));
  };
  const handleRename = (rawValue: string, i: AgentWorkItem) => {
    const value = rawValue.trim();
    if (value === "") {
      return;
    }
    if (value !== i.name) {
      editNameMutate({
        id: i.id,
        name: value,
      });
    }
    setEditingId(null);
  };
  const rawData = isAction ? dataAction : dataAgent?.action_packages;

  const actions: ActionServiceListResponse[] = Array.isArray(rawData)
    ? rawData
    : [];

  const hasData =
    (dataAgent?.action_packages && dataAgent.action_packages.length > 0) ||
    dataAction;
  const disableAction = isFetchingActionById || isLoadingActionById;
  // handle when response close sidebar width 1280px
  const pathname = usePathname();
  const { setOpen } = useSidebar();

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mql = window.matchMedia(`(max-width: ${RESPONSE_XL})`);

    const shouldGuard = pathname?.includes(`/${LABEL_AGENT.TYPE_WORKER}`);
    if (shouldGuard && mql.matches) {
      setOpen(false);
    }
    const onChange = (e: MediaQueryListEvent) => {
      if (!shouldGuard) return;
      if (e.matches) {
        setOpen(false);
      }
    };
    if (mql.addEventListener) mql.addEventListener("change", onChange);
    else mql.addListener(onChange);

    return () => {
      if (mql.removeEventListener) mql.removeEventListener("change", onChange);
      else mql.removeListener(onChange);
    };
  }, [pathname, setOpen]);
  const handleDownloadFile = async () => {
    try {
      const fileUris =
        selectedFiles.length > 0
          ? selectedFiles
          : valueFile?.download_uri
            ? [valueFile.download_uri]
            : [];

      if (fileUris.length === 0) return;
      const res = await downloadFileMutate({
        conv_id: String(selectedId),
        asset_uri: fileUris,
      });

      const urls = res.data;
      if (urls && urls.length > 0) {
        for (const downloadUrl of urls) {
          const link = document.createElement("a");
          link.href = downloadUrl;
          link.download = "";
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          await new Promise(resolve => setTimeout(resolve, 500));
        }
      }
    } catch (error) {
      console.error("Download failed:", error);
    }
  };

  const handleSelectFile = (uri: string) => {
    setSelectedFiles(prev =>
      prev.includes(uri)
        ? prev.filter(id => id !== uri)
        : [...prev, uri]
    );
  };
  return (
    <div className="flex flex-col">
      <div className="flex items-center justify-start bg-white border-b p-4 sticky top-0 z-50">
        <span className="border h-2.5 w-2.5 rounded-full bg-primary" />
        <span className="text-lg text-black font-bold ml-2">
          {!isLoadingAgentById ? (
            dataAgent?.name
          ) : (
            <div className="py-[10px]">
              <Skeleton className="h-2 w-[150px]" />
            </div>
          )}
        </span>
      </div>
      <div className="flex flex-1 overflow-hidden bg-[#f8f9fb]">
        {/* Sidebar */}
        <aside className="w-[260px] border-r bg-white dark:bg-sidebar flex flex-col flex-shrink-0 h-[calc(100vh-142px)]">
          <div className="py-4 px-2 border-b">
            <div className="relative mx-auto">
              <div className="absolute inset-y-0 -left-1 top-0 pl-3 flex items-center pointer-events-none">
                <Icon icon={Search} className="h-4 w-4 text-gray-400" />
              </div>
              <Input
                type="text"
                name="search"
                id="search"
                onChange={(e) => setSearchWorkItem(e.target.value)}
                className="w-full pl-8 pr-3 py-3 rounded-md"
                placeholder="Search"
              />
            </div>
            <div className="mt-4">
              <div
                className="flex items-center mb-2 cursor-pointer"
                onClick={() => setOpenDialog(true)}>
                <Plus size={20} className="text-primary" />
                <span className="font-semibold text-gray-700 text-sm ml-2">
                  Work Item
                </span>
              </div>
              <div onClick={() => setSelectedId(null)}
                className={cn(
                  "flex items-center gap-2 mb-2 rounded-md px-2 py-1.5 text-sm font-medium hover:bg-[#f6f3f4] dark:hover:bg-gray-600 cursor-pointer",
                  selectedId === null &&
                  "bg-[#ebe6e7] dark:bg-gray-700"
                )}
              >
                <PanelsTopLeft size={20} /> Dashboard
              </div>
              <div className="text-xs text-gray-400 mb-2">Work Items</div>
              {data.length > 0 && (
                <div className="flex-1 overflow-y-scroll max-h-[280px] space-y-1 scrollbar-gutter-stable">
                  {data.map((item: AgentWorkItem, index) => (
                    <div key={index}>
                      <div
                        key={index}
                        onClick={() => {
                          setSelectedId(item.id);
                        }}
                        className={cn(
                          "group flex items-center justify-between pl-0 p-2 py-1.5 rounded-md hover:bg-[#f6f3f4] dark:hover:bg-gray-600 cursor-pointer",
                          selectedId === item.id &&
                          "bg-[#ebe6e7] dark:bg-gray-700"
                        )}>
                        {editingId === item.id ? (
                          <input
                            autoFocus
                            defaultValue={item.name}
                            title="rename"
                            onBlur={(e) => handleRename(e.target.value, item)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") {
                                handleRename(
                                  (e.target as HTMLInputElement).value,
                                  item
                                );
                              }
                            }}
                            className="text-sm w-full px-1 py-0.5 border border-gray-300 rounded bg-white"
                          />
                        ) : (
                          <div className="truncate flex items-center w-full max-w-[200px] text-sm text-gray-800 dark:text-gray-300">
                            <TruncatedText
                              text={item?.name}
                              className="truncate"
                              tooltipSide="right"
                            />
                          </div>
                        )}

                        {typingByConversationId &&
                          typingByConversationId[item.id] &&
                          item.id !== selectedId ? (
                          <Loader2 className="w-4 h-4 text-black animate-spin" />
                        ) : (
                          <Popover
                            open={openPopoverId === item.id}
                            onOpenChange={(open) => {
                              setOpenPopoverId(open ? item.id : null);
                            }}>
                            <PopoverTrigger asChild>
                              <MoreHorizontal className="w-4 h-4 text-gray-500 cursor-pointer" />
                            </PopoverTrigger>

                            <PopoverContent
                              align="end"
                              sideOffset={4}
                              className="w-36 p-2 bg-white border border-gray-200 shadow-md rounded-md"
                              onOpenAutoFocus={(e) => e.preventDefault()}>
                              <div className="space-y-1 text-sm">
                                <button
                                  onClick={() => {
                                    setEditingId(item.id);
                                    setOpenPopoverId(null);
                                  }}
                                  className="gap-2 w-full text-left flex items-center px-2 py-1 rounded hover:bg-gray-100 cursor-pointer">
                                  <Pencil size={14} />
                                  Rename
                                </button>

                                <button className="gap-2 items-center flex w-full text-left px-2 py-1 rounded hover:bg-gray-100 cursor-pointer">
                                  <BadgeAlert size={14} />
                                  Open Trace
                                </button>

                                <button
                                  className="gap-2 items-center flex w-full text-left px-2 py-1 rounded text-red-500 hover:bg-red-50 cursor-pointer"
                                  onClick={() => {
                                    setOpenPopoverId(null);
                                    const isCurrentSelected =
                                      selectedId === item.id;
                                    const currentIndex = data.findIndex(
                                      (d) => d.id === item.id
                                    );
                                    deleteConversationMutate(item.id).then(
                                      () => {
                                        if (isCurrentSelected) {
                                          const nextIndex =
                                            currentIndex < data.length - 1
                                              ? currentIndex + 1
                                              : currentIndex - 1;
                                          const nextItem = data[nextIndex];
                                          setSelectedId(nextItem?.id || null);
                                        }
                                      }
                                    );
                                  }}>
                                  <Trash size={14} />
                                  {isDeleteConversation && (
                                    <Loader2 className="h-4 w-4 mr-2" />
                                  )}
                                  Delete
                                </button>
                              </div>
                            </PopoverContent>
                          </Popover>
                        )}
                      </div>
                    </div>
                  ))}
                  {hasNextPage && totalItems < 100 && (
                    <div className="flex items-center justify-center">
                      <button
                        onClick={() => fetchNextPage()}
                        disabled={isFetchingNextPage}
                        className="flex items-center text-sm text-primary px-4 py-2 cursor-pointer gap-1 hover:bg-gray-200 hover:rounded-2xl">
                        Show more <ChevronsDown size={16} />
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </aside>
        {selectedId === null ? (
          <DashboardWorker dataAgent={dataAgent} />
        ) : (
          <div className="flex flex-1 overflow-hidden bg-[#f8f9fb]">
            {/* Main Content */}
            {!isLoadingConversation && !isLoadingAgentById ? (
              <main className="flex-1 flex flex-col w-full h-[calc(100vh-142px)] dark:bg-sidebar">
                <div className="flex-1 flex flex-col">
                  {data.length > 0 && selectedId ? (
                    <MainContent
                      isLoadingConfig={isLoadingAgentById || isFetchingAgentById}
                      conversationId={selectedId || ""}
                      setTypingByConversationId={setTypingByConversationId}
                      typingByConversationId={typingByConversationId}
                      isLoadingConversation={isLoadingConversation}
                      nameAssistant={dataAgent?.name || "Assistant"}
                    />
                  ) : (
                    <>
                      {!showWelCome && (
                        <div className="bg-white dark:bg-card rounded-xl shadow-lg p-6 relative w-sm mx-2 mt-1">
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center gap-2">
                              <Info className="text-primary w-5 h-5" />
                              <span className="font-semibold text-gray-800 dark:text-gray-300">
                                Worker Agent
                              </span>
                            </div>
                            <Button
                              size="icon"
                              variant="ghost"
                              onClick={() => setShowWelCome(true)}
                              className="p-1 absolute right-4 top-4">
                              <X className="w-5 h-5 text-gray-400" />
                            </Button>
                          </div>
                          <div className="text-gray-700 text-sm my-3 break-words whitespace-pre-line">
                            Welcome to your {dataAgent?.name}, Worker Agent!
                            <br />
                            <br />
                            To start a Work Item, click{" "}
                            <b>&quot; + Work Item &quot;</b> at the top left near
                            the Search bar, or the button below
                          </div>
                          <div className="flex items-center justify-center w-full">
                            <Button
                              className="mt-2"
                              onClick={() => setOpenDialog(true)}>
                              Create Work Item <Plus className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      )}
                    </>
                  )}
                </div>
              </main>
            ) : (
              <div className="flex-1 flex items-center justify-center bg-white h-[calc(100vh-142px)]">
                <LoadingContent />
              </div>
            )}
            {/* Right Panel */}
            <aside
              className={`h-[calc(100vh-142px)] border-l bg-white flex flex-col p-0 pt-0 relative transition-all duration-300 ${showRightPanel
                ? "w-[340px]"
                : "w-8 min-w-[35px] max-w-[35px] overflow-hidden"
                }`}>
              <div
                className="absolute right-2 top-5 z-50 cursor-pointer fe"
                onClick={() => setShowRightPanel((v) => !v)}
                aria-label={
                  showRightPanel ? "Expand right panel" : " Collapse right panel"
                }>
                <ChevronRight
                  className={`w-5 h-5 text-gray-400 transition-transform ${!showRightPanel ? "rotate-180" : "rotate-0"
                    }`}
                />
              </div>
              {showRightPanel && (
                <Tabs
                  value={rightTab}
                  onValueChange={setRightTab}
                  className="flex flex-col gap-0">
                  <div className="flex items-center justify-between px-3 border-b sticky top-0 z-10">
                    <TabsList className="flex justify-start items-center gap-8 px-0 py-0 mt-2 bg-transparent rounded-none shadow-none">
                      <TabsTrigger
                        value="configuration"
                        className="cursor-pointer text-sm font-semibold text-gray-400 dark:text-muted-foreground 
                      px-1 py-2 pb-3 m-0 bg-transparent border-none shadow-none relative 
                      focus:outline-none transition-colors hover:text-black dark:hover:text-foreground 
                      data-[state=active]:text-black dark:data-[state=active]:text-foreground 
                      data-[state=active]:!bg-transparent data-[state=active]:shadow-none
                      data-[state=active]:after:absolute data-[state=active]:after:w-full 
                      data-[state=active]:after:h-0.5 data-[state=active]:after:bg-black 
                      dark:data-[state=active]:after:bg-primary data-[state=active]:after:bottom-0 
                      data-[state=active]:after:left-0">
                        Configuration
                      </TabsTrigger>
                      <TabsTrigger
                        value="files"
                        className="cursor-pointer text-sm font-semibold text-gray-400 dark:text-muted-foreground 
                      px-1 py-2 pb-3 m-0 bg-transparent border-none shadow-none relative 
                      focus:outline-none transition-colors hover:text-black dark:hover:text-foreground 
                      data-[state=active]:text-black dark:data-[state=active]:text-foreground 
                      data-[state=active]:!bg-transparent data-[state=active]:shadow-none
                      data-[state=active]:after:absolute data-[state=active]:after:w-full 
                      data-[state=active]:after:h-0.5 data-[state=active]:after:bg-black 
                      dark:data-[state=active]:after:bg-primary data-[state=active]:after:bottom-0 
                      data-[state=active]:after:left-0">
                        Files
                      </TabsTrigger>
                    </TabsList>
                  </div>
                  <div className="flex-1 flex flex-col">
                    <TabsContent value="configuration" className="flex flex-col">
                      <div
                        className={`flex-1 pr-2 pl-4 overflow-y-scroll max-h-[calc(100vh-265px)] bg-sidebar scrollbar-gutter-stable`}>
                        <div className="text-xs text-black-500 mb-4 mt-3">
                          <div className="flex items-center mb-2 gap-2">
                            <span className="text-[15px] font-bold">
                              Description
                            </span>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <CircleHelp
                                  size={15}
                                  color="gray"
                                  className="cursor-pointer"
                                />
                              </TooltipTrigger>
                              <TooltipContent side="top" className="break-words">
                                A brief overview of the AI Agent&apos;s purpose.
                              </TooltipContent>
                            </Tooltip>
                          </div>
                          <div className="text-gray-700 text-sm mt-1 mb-3 whitespace-pre-line break-words">
                            {isLoadingAgentById || isFetchingAgentById ? (
                              <Skeleton className="h-[70px] w-[300px] rounded-xl " />
                            ) : (
                              dataAgent?.description || "--/--"
                            )}
                          </div>
                        </div>
                        <div className="mb-4 flex flex-col">
                          <div className="flex items-center mb-2 gap-2">
                            <span className="text-[15px] font-bold">Runbook</span>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <CircleHelp
                                  size={15}
                                  color="gray"
                                  className="cursor-pointer"
                                />
                              </TooltipTrigger>
                              <TooltipContent side="top" className="break-words">
                                Defines the automated workflow for this agent.
                              </TooltipContent>
                            </Tooltip>
                          </div>
                          <Button
                            variant="outline"
                            className="mr-auto"
                            disabled={isLoadingAgentById || isFetchingAgentById}
                            onClick={() => setOpenRunBook(true)}>
                            Open Runbook Editor <SquareArrowOutUpRight />
                          </Button>
                        </div>
                        <div className="mb-4">
                          <div className="flex items-center justify-between mb-2 gap-2">
                            <div className="flex items-center gap-2">
                              <span className="text-[15px] font-bold">Actions</span>
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <CircleHelp
                                    size={15}
                                    color="gray"
                                    className="cursor-pointer"
                                  />
                                </TooltipTrigger>
                                <TooltipContent side="top" className="break-words">
                                  Tasks and operations this agent can perform.
                                </TooltipContent>
                              </Tooltip>
                            </div>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Button
                                  size="icon"
                                  variant="outline"
                                  disabled={
                                    disableAction ||
                                    isLoadingAgentById ||
                                    isFetchingAgentById
                                  }
                                  className="h-7 w-7 p-0 rounded-full"
                                  onClick={() => setIsAction(true)}>
                                  <RefreshCcw
                                    style={{ transformBox: "fill-box" }}
                                    className={`h-4 w-4 origin-center ${disableAction ? "animate-spin" : ""
                                      }`}
                                  />
                                </Button>
                              </TooltipTrigger>
                              <TooltipContent side="top">
                                Refresh Actions
                              </TooltipContent>
                            </Tooltip>
                          </div>
                          {disableAction ||
                            isLoadingAgentById ||
                            isFetchingAgentById ||
                            isAction ? (
                            <Skeleton className="h-4 w-[300px]" />
                          ) : (
                            <>
                              {hasData ? (
                                actions.map((action, index) => {
                                  const isExpanded = expandedIndex === index;
                                  return (
                                    <div
                                      className="flex flex-col gap-2"
                                      key={index}>
                                      <div className="flex flex-col rounded-md hover:bg-gray-50">
                                        <div
                                          className="flex items-center justify-between py-1 cursor-pointer"
                                          onClick={() => toggleExpand(index)}>
                                          <div className="flex items-center gap-2 overflow-hidden">
                                            <Zap className="text-orange-400 w-4 h-4" />
                                            <span className="text-sm text-gray-800 dark:text-gray-300 truncate-text">
                                              <TruncatedText
                                                text={action.name || "--"}
                                                className="mr-2"
                                                tooltipSide="top"
                                              />
                                            </span>
                                            <Tooltip>
                                              <TooltipTrigger asChild>
                                                <CircleHelp
                                                  size={15}
                                                  color="gray"
                                                  className="cursor-pointer"
                                                />
                                              </TooltipTrigger>
                                              <TooltipContent
                                                side="top"
                                                className="break-words">
                                                Action package which groups
                                                actions/tools
                                              </TooltipContent>
                                            </Tooltip>
                                          </div>
                                          <div className="flex items-center gap-2">
                                            <span
                                              className={cn(
                                                "border h-3 w-3 rounded-full bg-primary",
                                                action.status
                                                  ? "bg-green-500"
                                                  : "bg-red-500"
                                              )}
                                            />
                                            <ChevronRight
                                              size={16}
                                              className={`text-gray-400 transition-transform duration-200 ${isExpanded ? "rotate-90" : ""
                                                }`}
                                            />
                                          </div>
                                        </div>
                                        {isExpanded && (
                                          <div className="px-4">
                                            <div className="text-xs text-gray-500 pb-2">
                                              {action.description || "--/--"}
                                            </div>
                                            <div className="flex flex-wrap items-center gap-1">
                                              {(action.action_selected ?? []).map(
                                                (item, i) => (
                                                  <div
                                                    key={i}
                                                    className="flex items-center p-2 border rounded-lg bg-accent cursor-pointer">
                                                    <div className="text-sm font-medium text-gray-600 dark:text-gray-500">
                                                      {item}
                                                    </div>
                                                  </div>
                                                )
                                              )}
                                            </div>
                                          </div>
                                        )}
                                      </div>
                                    </div>
                                  );
                                })
                              ) : (
                                <div className="text-xs text-gray-400 mt-1">
                                  No actions added.
                                </div>
                              )}
                            </>
                          )}
                        </div>
                        <div className="mb-4">
                          <span className="text-[15px] font-bold">Permissions</span>
                          <div className="text-xs text-gray-400 mt-1">
                            No permissions needed.
                          </div>
                        </div>
                        <div className="mb-4">
                          <span className="text-[15px] font-bold">LLM</span>
                          {isLoadingAgentById || isFetchingAgentById ? (
                            <Skeleton className="h-3 w-[300px] rounded-md mt-1" />
                          ) : (
                            <div className="text-sm text-black font-bold mt-1 flex items-center gap-2">
                              <Image
                                src={getProviderIcon(dataAgent?.model.provider)}
                                alt="open ai logo"
                                height={20}
                                width={20}
                                priority
                                className="dark:invert"
                              />
                              {dataAgent?.model.provider}
                              <span className="ml-2 font-semibold">
                                {dataAgent?.model.name}
                              </span>
                            </div>
                          )}
                        </div>
                        <div className="mb-4">
                          <span className="text-[15px] font-bold">
                            Agent Version
                          </span>
                          <div className="text-xs text-gray-700 mt-1">
                            {isLoadingAgentById || isFetchingAgentById ? (
                              <Skeleton className="h-2 w-[300px]" />
                            ) : (
                              dataAgent?.version
                            )}
                          </div>
                        </div>
                        <div className="mb-4">
                          <span className="text-[15px] font-bold">Knowledge</span>
                          {isLoadingAgentById || isFetchingAgentById ? (
                            <Skeleton className="h-3 w-[300px] rounded-md mt-1" />
                          ) : (
                            <>
                              {(dataAgent?.advanced_options?.kb_names.length === 0) ? (
                                <div className="text-xs text-gray-400 mt-1">
                                  No uploaded knowledge files.
                                </div>
                              ) : (
                                <div className="flex flex-wrap gap-2 mb-2">
                                  {dataAgent?.advanced_options?.kb_names
                                    ?.filter((kb) => kb.trim() !== "")
                                    .map((kb, index) => (
                                      <div
                                        key={index}
                                        className="flex items-center gap-1 border bg-secondary [a&]:hover:bg-secondary/90 px-2 py-1 rounded-md text-xs"
                                      >
                                        <span>{kb}</span>
                                      </div>
                                    ))}
                                </div>
                              )}
                            </>
                          )}
                        </div>
                        <div className="mb-4">
                          <span className="text-[15px] font-bold">
                            Architecture
                          </span>
                          <div className="text-xs text-gray-700 mt-1">
                            Assistant
                          </div>
                        </div>
                        <div className="mb-4">
                          <span className="text-[15px] font-bold">Reasoning</span>
                          {isLoadingAgentById || isFetchingAgentById ? (
                            <Skeleton className="h-3 w-[300px] rounded-md mt-1" />
                          ) : (
                            <div className="text-xs text-gray-700 mt-1">
                              {dataAgent?.advanced_options?.reasoning}
                            </div>)}
                        </div>
                        <div className="mb-4">
                          <span className="text-[15px] font-bold">LangSmith</span>
                        </div>
                      </div>
                      <div className="sticky bottom-0 bg-white border-t px-4 pt-5 flex items-center justify-end gap-2">
                        <div className="rounded-full cursor-pointer bg-gray-100 p-2 w-8 h-8 flex items-center justify-center text-gray-500 hover:bg-gray-200 dark:hover:bg-gray-800">
                          <Ellipsis />
                        </div>
                        <Button
                          className="mt-auto"
                          disabled={
                            isLoadingAgentById ||
                            isFetchingAgentById ||
                            isFetchingActionById
                          }
                          onClick={() => {
                            setShowEditModal(true);
                            setIsAction(false);
                          }}>
                          Edit Agent
                          <SquareArrowOutUpRight />
                        </Button>
                      </div>
                    </TabsContent>
                    <TabsContent value="files">
                      <div className="overflow-y-scroll h-[calc(100vh-187px)] bg-sidebar scrollbar-gutter-stable pl-4 pr-2 pb-3">
                        <div className="flex items-center justify-between pt-4 pb-2 mb-2.5 border-b border-gray-200 font-semibold text-gray-700 text-sm">
                          <div className="flex items-center gap-x-2">
                            <span>Name</span>
                          </div>
                          <div className="flex items-center gap-x-4 pr-5">
                            {selectedFiles.length > 0 && (
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleDownloadFile()}
                                disabled={isDownloadFile}
                                loading={isDownloadFile}
                                className="cursor-pointer p-0 h-5 flex items-center gap-1"
                              >
                                <Download size={15} /> Download ({selectedFiles.length})
                              </Button>
                            )}
                            <span>Shared on</span>
                          </div>
                        </div>
                        {isLoading && <div className="h-[calc(100vh-250px)] w-full flex items-center justify-center">
                          <LoadingContent />
                        </div>}
                        {(listFile && listFile?.length > 0) ? listFile.map((item, index) => (
                          <div
                            key={`${item.uri}-${index}`}
                            onClick={() => {
                              setValueFile({ name: item.name, download_uri: String(item.uri) });
                            }}
                            onMouseEnter={() => setHoveredIndex(index)}
                            onMouseLeave={() => setHoveredIndex(null)}
                            className={`flex items-center justify-between py-2 px-0.5 rounded-md cursor-pointer 
                                             ${hoveredIndex === index ? 'bg-[#f6f3f4] dark:bg-gray-600' : ''}
                                           `}
                          >
                            <div className="flex items-center gap-x-2">
                              <input
                                type="checkbox"
                                checked={selectedFiles.includes(String(item.uri))}
                                onChange={() => handleSelectFile(String(item.uri))}
                                onMouseEnter={e => e.stopPropagation()}
                                onMouseLeave={e => e.stopPropagation()}
                                onClick={e => e.stopPropagation()}
                                className="accent-primary border-primary"
                              />
                              <div>{getFileIcon(item.mime_type)}</div>
                              <TruncatedText
                                text={item.name}
                                className="truncate w-45"
                                tooltipSide="right"
                              />
                            </div>
                            <div>{formatDate(String(item.created_at), DATE_FORMAT)}</div>
                          </div>
                        )) : <div className="h-[calc(100vh-250px)] w-full flex items-center justify-center">No files in this conversation.</div>}
                      </div>
                    </TabsContent>
                  </div>
                </Tabs>
              )}
            </aside>
          </div>
        )}
      </div>
      <CreateRunBookModal
        openModal={openRunBook}
        onOpenChange={setOpenRunBook}
        onClose={() => {
          setOpenRunBook(false);
        }}
        initialContent={dataDetailAgent.contentHTML}
        onSave={handleSaveFileRunBook}
        idAgent={id_agt}
      />
      {openDialog && (
        <SearchDocumentDialog
          dt_id={dataAgent?.dt_id}
          id_agt={id_agt}
          open={openDialog}
          onOpenChange={setOpenDialog}
          onCreateWorkItem={handleCreateWorkItem}
        />
      )}

      {showEditModal && (
        <EditAgentOptionDialog
          openDialog={showEditModal}
          type={LABEL_AGENT.WORKER}
          onOpenChange={setShowEditModal}
          onClose={() => {
            setShowEditModal(false);
          }}
          setIsLoadingCreate={setIsLoadingCreate}
          onCloseNewAgent={() => false}
          id={id_agt}
        />
      )}
      <DialogConfirm
        type="confirm"
        open={isDownload}
        onOpenChange={(open) => setIsDownload(open)}
        isLoading={isDownloadFile}
        title="Download file?"
        description={`The file ${valueFile.name} will be saved to your device once the download starts.`}
        confirmText="Yes"
        cancelText="Cancel"
        onCancel={() => setIsDownload(false)}
        onConfirm={handleDownloadFile}
      />
    </div>
  );
}
