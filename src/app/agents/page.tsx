"use client";

import {
  ArrowRight,
  BookmarkMinus,
  BookmarkPlus,
  ChevronsRight,
  Edit2,
  Loader2Icon,
  MessageSquare,
  MoreHorizontal,
  Package,
  Pentagon,
  Search,
  Trash2,
} from "lucide-react";
import Link from "next/link";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Icon } from "@/components/ui/icon";
import { useCallback, useState } from "react";
import { AgentTypeApiItem } from "@/types/agent";
import CreateAgentDialog from "./dialog-create-agent";
import EditAgentOptionDialog from "./edit-agent-option";
import LoadingContent from "@/components/custom/loading-content";
import {
  useDeleteAgentById,
  useExportAgent,
  useListAgentManagement,
  useListAgentTemplate,
  useSetAgentTemplate,
} from "./hooks/use-agent";
import { LABEL_AGENT, META_DATA } from "@/constants";
import InfiniteScroll from "react-infinite-scroll-component";
import DialogConfirm from "@/components/custom/dialog-confirm";
import QUERY_KEY from "@/lib/tanstack-query/query-keys";
import { TruncatedText } from "@/components/custom/truncated_text";
import {
  Carousel,
  CarouselNext,
  CarouselPrevious,
  CarouselContent,
  CarouselItem,
} from "@/components/ui/carousel";
import { AgentTemplateResponse } from "@/types/agent-document";
import EditAgentOptionTemplateDialog from "./create-agent-option-template";

export default function AgentsPage() {
  const [showCreAgentDialog, setShowCreAgentDialog] = useState<boolean>(false);
  const [showEditModal, setShowEditModal] = useState<boolean>(false);
  const [showEditModalTemplate, setShowEditModalTemplate] =
    useState<boolean>(false);
  const [idItemAgent, setIdItemAgent] = useState<string | undefined>("");
  const { deleteAgentByIdMutate, isPending } = useDeleteAgentById();
  const [isLoadingCreate, setIsLoadingCreate] = useState<boolean>(false);
  const [popoverStates, setPopoverStates] = useState<Record<string, boolean>>(
    {}
  );
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [typeExport, setTypeExport] = useState({ id: "", fieldName: "" });
  const [triggerExport, setTriggerExport] = useState<boolean>(false);
  const { isLoadingFile } = useExportAgent(
    typeExport.id,
    typeExport.fieldName,
    triggerExport
  );
  const [deleteDialogStates, setDeleteDialogStates] = useState<
    Record<string, boolean>
  >({});
  const {
    data,
    isFetching,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    searchParams,
    setSearchParams,
    debouncedSearchParams,
  } = useListAgentManagement(
    "",
    META_DATA.DEFAULT_LIMIT_SIZE,
    QUERY_KEY.GET_AGENT_MANAGEMENT
  );

  const { agentTemplateList, isLoadingAgentTemplateList } =
    useListAgentTemplate(searchParams);

  const { setAgentTemplateMutate } = useSetAgentTemplate();

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchParams(e.target.value);
  };

  const handleShowDiaLogEdit = (id: string) => {
    setIdItemAgent(id);
    setShowEditModal(true);
    setPopoverOpen(id, false);
  };

  const handleShowDiaLogEditTemplate = (id: string) => {
    setIdItemAgent(id);
    setShowEditModalTemplate(true);
    setPopoverOpen(id, false);
  };

  const isDebouncing = searchParams !== debouncedSearchParams;

  const loadMore = () => {
    // Only call fetchNextPage if we have more pages and not currently fetching
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage().catch((error) => {
        console.error("Error fetching next page:", error);
      });
    }
  };

  const handleDeleteAgent = (id: string) => {
    deleteAgentByIdMutate(id);
    setDeleteDialogStates((prev) => ({
      ...prev,
      [id]: false,
    }));
    setPopoverOpen(id, false);
  };

  const setDeleteDialogOpen = (agentId: string, open: boolean) => {
    setDeleteDialogStates((prev) => ({
      ...prev,
      [agentId]: open,
    }));
  };

  const isDeleteDialogOpen = (agentId: string) => {
    return deleteDialogStates[agentId] || false;
  };
  const setPopoverOpen = (agentId: string, open: boolean) => {
    if (!open) {
      setTriggerExport(false);
    }
    setPopoverStates((prev) => ({
      ...prev,
      [agentId]: open,
    }));
  };
  const isPopoverOpen = (agentId: string) => {
    return popoverStates[agentId] || false;
  };

  const handleExport = (id: string, name: string) => {
    if (!id) return;
    setTypeExport({ id, fieldName: name });
    setPopoverOpen(id, false);
    setTriggerExport(true);
    setLoadingId(id);
  };

  const handleSetTemplate = useCallback(
    (id: string, is_template: boolean) => {
      setAgentTemplateMutate({ id, is_template: !is_template });
    },
    [setAgentTemplateMutate]
  );

  return (
    <div className="p-15 flex items-center flex-col gap-4">
      <div>
        <div>
          <div className="flex items-center justify-center mb-2">
            <Pentagon size={40} strokeWidth={2} color="#1a5c78" />
            <h1 className="ml-2 text-4xl font-bold text-gray-800 dark:text-gray-300">
              Agents
            </h1>
          </div>
          <p className="text-gray-600 dark:text-gray-500 text-center">
            Where teams go to work with Enterprise AI Agents
          </p>
        </div>
        <div className="relative w-full max-w-2xl mx-2 mt-4">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Icon icon={Search} className="h-5 w-5 text-gray-400" />
          </div>
          <Input
            type="text"
            name="search"
            id="search"
            value={searchParams}
            onChange={handleSearchChange}
            className="w-[400px] pl-10 pr-3 py-3 rounded-md"
            placeholder="Search"
          />
          {isDebouncing && (
            <div className="absolute inset-y-0 right-0 pr-6 flex items-center">
              <div className="animate-spin h-4 w-4 border-2 border-gray-400 border-t-transparent rounded-full"></div>
            </div>
          )}
        </div>
      </div>

      <div className="w-full max-w-7xl">
        <h2 className="text-lg text-gray-800 dark:text-gray-300 font-semibold">
          Templates
        </h2>
        <p className="text-gray-600 dark:text-gray-500 mb-4 lg:w-full">
          Get started quickly with a pre-configured agent built to solve a
          specific use case.
        </p>
        <div>
          {isLoadingAgentTemplateList ? (
            <div className="h-[220px] flex justify-center items-center">
              <LoadingContent />
            </div>
          ) : (
            <Carousel
              opts={{
                align: "start",
              }}>
              <CarouselContent>
                {agentTemplateList?.items &&
                agentTemplateList?.items.length > 0 ? (
                  agentTemplateList?.items.map(
                    (item: AgentTemplateResponse) => (
                      <CarouselItem
                        key={item.id}
                        className="basis-1/2 lg:basis-1/2 xl:basis-1/3 2xl:basis-1/4 sm:basis-1/1 md:basis-1/1">
                        <div
                          key={item.id}
                          className="h-[220px] border rounded-xl p-4 shadow-sm bg-white flex flex-col justify-between">
                          <div className="flex-1 flex flex-col gap-2">
                            <div className="flex justify-between items-center">
                              <div className="font-semibold text-base truncate pr-2">
                                <TruncatedText
                                  text={item.name}
                                  className="mr-2"
                                  tooltipSide="top"
                                />
                              </div>
                              <div>
                                <Icon
                                  icon={
                                    item.type === LABEL_AGENT.WORKER
                                      ? ChevronsRight
                                      : MessageSquare
                                  }
                                  className="flex-shrink-0 text-[#1a5c78]"
                                />
                              </div>
                            </div>
                            <p className="text-sm text-gray-600 dark:text-gray-500 mb-2 line-clamp-3 whitespace-pre-line break-words">
                              {item.description}
                            </p>
                            {loadingId === item.id && isLoadingFile && (
                              <div className="text-sm flex items-center text-gray-600 dark:text-gray-500">
                                Exporting:
                                <Loader2Icon
                                  size={20}
                                  className="animate-spin block mx-2"
                                  style={{ transformOrigin: "50% 50%" }}
                                />
                              </div>
                            )}
                          </div>
                          <div className="flex justify-between items-center">
                            <div className="grid grid-cols-1">
                              <div className="flex items-center ">
                                <p className="text-xs text-muted-foreground">
                                  {item.n_action_packages} action packages
                                </p>
                              </div>
                            </div>
                            <div className="flex justify-between items-center">
                              <Button
                                variant="default"
                                onClick={() =>
                                  handleShowDiaLogEditTemplate(item.id)
                                }>
                                Create
                              </Button>
                            </div>
                          </div>
                        </div>
                      </CarouselItem>
                    )
                  )
                ) : (
                  <CarouselItem className="basis-1/2 lg:basis-1/2 xl:basis-1/3 2xl:basis-1/4 sm:basis-1/1 md:basis-1/1">
                    <div className="h-[220px] border rounded-xl p-4 shadow-sm border-dashed bg-gray-100 flex flex-col justify-between">
                      <div className="flex-1 flex flex-col gap-2 justify-center items-center">
                        <p className="text-gray-500 font-medium">
                          No templates found
                        </p>
                      </div>
                    </div>
                  </CarouselItem>
                )}
              </CarouselContent>
              <CarouselPrevious />
              <CarouselNext />
            </Carousel>
          )}
        </div>
      </div>

      <div className="w-full max-w-7xl">
        <h2 className="flex justify-start text-lg text-gray-800 dark:text-gray-300 font-semibold mb-4">
          My Agents
        </h2>

        <InfiniteScroll
          dataLength={data.length}
          next={loadMore}
          hasMore={!!hasNextPage}
          loader={
            isFetchingNextPage ? (
              <div className="col-span-full flex justify-center py-4">
                <LoadingContent />
              </div>
            ) : null
          }
          scrollThreshold={0.8}
          scrollableTarget="main-scroll-container"
          endMessage={null}>
          {isFetching || isLoadingCreate ? (
            <div className="h-[60vh]">
              <LoadingContent />
            </div>
          ) : (
            <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 sm:grid-cols-1 md:grid-cols-1">
              <div
                onClick={() => setShowCreAgentDialog(true)}
                className="h-[220px] border border-dashed flex items-center justify-center rounded-xl bg-gray-100 cursor-pointer hover:bg-gray-200 transition-colors">
                <div className="flex flex-col items-center">
                  <div className="bg-white rounded-full p-4 mb-4 shadow">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                      strokeWidth={1.5}
                      stroke="currentColor"
                      className="w-8 h-8 text-gray-500">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M12 4.5v15m7.5-7.5h-15"
                      />
                    </svg>
                  </div>
                  <p className="text-gray-500 font-medium">Create New Agent</p>
                </div>
              </div>

              {data.map((item: AgentTypeApiItem) => (
                <div
                  key={item.id}
                  className="h-[220px] border rounded-xl p-4 shadow-sm bg-white flex flex-col justify-between">
                  <div className="flex-1 flex flex-col gap-2">
                    <div className="flex justify-between items-center">
                      <div className="font-semibold text-base truncate pr-2">
                        <TruncatedText
                          text={item.name}
                          className="mr-2"
                          tooltipSide="top"
                        />
                      </div>
                      <div className="flex items-center gap-2">
                        <Icon
                          icon={
                            item.type === LABEL_AGENT.WORKER
                              ? ChevronsRight
                              : MessageSquare
                          }
                          className="flex-shrink-0 text-[#1a5c78]"
                        />
                      </div>
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-500 mb-2 line-clamp-3 whitespace-pre-line break-words">
                      {item.description}
                    </p>
                    {loadingId === item.id && isLoadingFile && (
                      <div className="text-sm flex items-center text-gray-600 dark:text-gray-500">
                        Exporting:
                        <Loader2Icon
                          size={20}
                          className="animate-spin block mx-2"
                          style={{ transformOrigin: "50% 50%" }}
                        />
                      </div>
                    )}
                  </div>
                  <div className="flex justify-between items-center">
                    <div className="grid grid-cols-1">
                      <div className="flex items-center ">
                        <p className="text-xs text-muted-foreground">
                          {item.n_action_packages} action packages
                        </p>
                      </div>
                    </div>
                    <div className="flex justify-between items-center">
                      <Popover
                        open={isPopoverOpen(item.id)}
                        onOpenChange={(open) => setPopoverOpen(item.id, open)}>
                        <PopoverTrigger asChild>
                          <Button
                            variant="outline"
                            className="mr-2 rounded-full"
                            size="icon"
                            disabled={loadingId === item.id && isLoadingFile}>
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-80 p-4">
                          {/* Edit */}
                          <div
                            onClick={() => handleShowDiaLogEdit(item.id)}
                            className="flex items-start space-x-2 hover:bg-gray-100 p-3 rounded-md cursor-pointer">
                            <Edit2 className="w-4 h-4 text-gray-700 mt-1" />
                            <div>
                              <div className="text-sm font-semibold text-gray-900">
                                Edit
                              </div>
                              <div className="text-xs text-gray-500">
                                Change configuration
                              </div>
                            </div>
                          </div>
                          {/* Divider Line */}
                          <div className="border-t my-1" />
                          {/* Export */}
                          <div
                            onClick={() => handleExport(item.id, item.name)}
                            className="flex items-center justify-between hover:bg-gray-100 p-3 rounded-md cursor-pointer ">
                            <div className="flex items-start space-x-2">
                              <Package className="w-4 h-4 text-gray-700 mt-1" />
                              <div>
                                <div className="text-sm font-semibold text-gray-900">
                                  Export
                                </div>
                                <div className="text-xs text-gray-500">
                                  Create Agent Package Json file
                                </div>
                              </div>
                            </div>
                          </div>
                          {/* Set Template */}
                          <div
                            onClick={() =>
                              handleSetTemplate(item.id, item.is_template)
                            }
                            className="flex items-center justify-between hover:bg-gray-100 p-3 rounded-md cursor-pointer">
                            <div className="flex items-start space-x-2">
                              {item.is_template ? (
                                <BookmarkMinus className="w-4 h-4 text-gray-700 mt-1" />
                              ) : (
                                <BookmarkPlus className="w-4 h-4 text-gray-700 mt-1" />
                              )}
                              <div>
                                <div className="text-sm font-semibold text-gray-900">
                                  {item.is_template
                                    ? "Unset Template"
                                    : "Set Template"}
                                </div>
                                <div className="text-xs text-gray-500">
                                  {item.is_template
                                    ? "Unset this agent as a template"
                                    : "Set this agent as a template"}
                                </div>
                              </div>
                            </div>
                          </div>
                          {/* Divider Line */}
                          <div className="border-t my-1" />
                          <DialogConfirm
                            type="delete"
                            open={isDeleteDialogOpen(item.id)}
                            onOpenChange={(open) =>
                              setDeleteDialogOpen(item.id, open)
                            }
                            isLoading={isPending}
                            title="Delete Agent"
                            description="Are you sure you want to delete this agent?"
                            confirmText="Delete"
                            cancelText="Cancel"
                            onCancel={() => setDeleteDialogOpen(item.id, false)}
                            onConfirm={() => handleDeleteAgent(item.id)}
                            triggerElement={
                              <div className="flex items-start space-x-2 hover:bg-red-50 dark:hover:bg-red-900/30 p-3 rounded-md cursor-pointer">
                                <Trash2 className="w-4 h-4 text-red-600 mt-1" />
                                <div>
                                  <div className="text-sm font-semibold text-red-600">
                                    Delete
                                  </div>
                                  <div className="text-xs text-red-400">
                                    Permanently remove this agent
                                  </div>
                                </div>
                              </div>
                            }
                          />
                        </PopoverContent>
                      </Popover>
                      <Link
                        href={`/${
                          item.type === LABEL_AGENT.WORKER
                            ? "worker-agents"
                            : "conversational-agents"
                        }/${item.id}`}>
                        <Button
                          variant="default"
                          className="ml-auto rounded-l-full rounded-r-full px-6 flex items-center gap-2 w-auto">
                          Chat
                          <ArrowRight className="w-4 h-4" />
                        </Button>
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </InfiniteScroll>
      </div>

      <CreateAgentDialog
        openDialogAgent={showCreAgentDialog}
        onOpenChangeAgent={setShowCreAgentDialog}
        setIsLoadingCreate={setIsLoadingCreate}
        onClose={() => {
          setShowCreAgentDialog(false);
        }}
      />
      {idItemAgent && (
        <EditAgentOptionDialog
          openDialog={showEditModal}
          onOpenChange={setShowEditModal}
          onClose={() => {
            setShowEditModal(false);
          }}
          setIsLoadingCreate={setIsLoadingCreate}
          onCloseNewAgent={() => false}
          id={idItemAgent}
        />
      )}
      {idItemAgent && (
        <EditAgentOptionTemplateDialog
          openDialog={showEditModalTemplate}
          onOpenChange={setShowEditModalTemplate}
          onClose={() => {
            setShowEditModalTemplate(false);
          }}
          setIsLoadingCreate={setIsLoadingCreate}
          onCloseNewAgent={() => false}
          id={idItemAgent}
        />
      )}
    </div>
  );
}
