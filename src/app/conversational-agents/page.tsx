"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  ArrowRight,
  BookmarkMinus,
  BookmarkPlus,
  BotMessageSquareIcon,
  Edit2,
  Loader2Icon,
  MessageSquare,
  MoreHorizontal,
  Package,
  Search,
  Trash2,
} from "lucide-react";
import Link from "next/link";
import { Icon } from "@/components/ui/icon";
import {
  useDeleteAgentById,
  useExportAgent,
  useListAgentManagement,
  useSetAgentTemplate,
} from "../agents/hooks/use-agent";
import { useCallback, useState } from "react";
import { AgentTypeApiItem } from "@/types/agent";
import LoadingContent from "@/components/custom/loading-content";
import InfiniteScroll from "react-infinite-scroll-component";
import EditAgentOptionDialog from "../agents/edit-agent-option";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import DialogConfirm from "@/components/custom/dialog-confirm";
import { META_DATA, LABEL_AGENT } from "@/constants";
import CreateAgentDialog from "../agents/dialog-create-agent";
import QUERY_KEY from "@/lib/tanstack-query/query-keys";
import { TruncatedText } from "@/components/custom/truncated_text";

export default function ConversationAgentsPage() {
  const [idItemAgent, setIdItemAgent] = useState<string | undefined>("");
  const [showEditModal, setShowEditModal] = useState<boolean>(false);
  const [isLoadingCreate, setIsLoadingCreate] = useState<boolean>(false);
  const [showCreAgentDialog, setShowCreAgentDialog] = useState<boolean>(false);
  const [typeExport, setTypeExport] = useState({ id: "", fieldName: "" });
  const [triggerExport, setTriggerExport] = useState<boolean>(false);
  const { isLoadingFile } = useExportAgent(
    typeExport.id,
    typeExport.fieldName,
    triggerExport
  );
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [deleteDialogStates, setDeleteDialogStates] = useState<
    Record<string, boolean>
  >({});
  const [popoverStates, setPopoverStates] = useState<Record<string, boolean>>(
    {}
  );
  const { deleteAgentByIdMutate, isPending } = useDeleteAgentById();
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
    LABEL_AGENT.CONVERSATION,
    META_DATA.DEFAULT_LIMIT_SIZE,
    QUERY_KEY.GET_AGENT_MANAGEMENT_ITEMS
  );

  const { setAgentTemplateMutate } = useSetAgentTemplate();

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchParams(e.target.value);
  };

  const handleShowDiaLogEdit = (id: string) => {
    setIdItemAgent(id);
    setShowEditModal(true);
    setPopoverOpen(id, false);
  };
  const isDebouncing = searchParams !== debouncedSearchParams;

  const loadMore = () => {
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
    <>
      {isLoadingCreate && isFetching ? (
        <div className="bg-gray-50 flex h-[calc(100vh)] items-center flex-col">
          <LoadingContent
            title="Payment Remittance Reconciliation Agent"
            subtitle="Creating Data Models..."
          />
        </div>
      ) : (
        <div className="p-8 bg-gray-50 flex h-[calc(100vh-81px)] items-center flex-col">
          <div className="flex flex-col items-center gap-4">
            <div className="flex items-center gap-2 justify-center">
              <BotMessageSquareIcon size={50} strokeWidth={2} color="#1a5c78" />
              <h1 className="text-4xl font-bold text-gray-800 dark:text-gray-300">
                Welcome to Conversational Room
              </h1>
            </div>
            <p className="text-gray-600 dark:text-gray-500 text-center">
              Where teams go to conversation with Enterprise AI Agents
            </p>
            <div className="relative">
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

          {/* Cards */}
          <div className="mt-10 w-full max-w-7xl">
            <div className="flex items-center justify-start mb-4">
              <Icon
                icon={MessageSquare}
                className="flex-shrink-0 text-[#1a5c78]"
              />
              <p className="pl-1 text-gray-800 dark:text-gray-300 font-semibold">
                Conversational Agents
              </p>
            </div>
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
              {isFetching ? (
                <div className="h-[60vh]">
                  <LoadingContent />
                </div>
              ) : (
                <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 sm:grid-cols-1 md:grid-cols-1">
                  <div
                    onClick={() => setShowCreAgentDialog(true)}
                    className="h-[220px] border border-dashed flex items-center justify-center rounded-xl bg-gray-100 cursor-pointer hover:bg-gray-200 dark:hover:bg-gray-800 transition-colors">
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
                      <p className="text-gray-500 font-medium">
                        Create New Conversational Agent
                      </p>
                    </div>
                  </div>
                  {data.map((card: AgentTypeApiItem, idx) => (
                    <div
                      key={idx}
                      className="min-h-[220px] bg-white rounded-xl border shadow-sm p-4 flex flex-col">
                      <div className="font-semibold text-base truncate mb-2">
                        <TruncatedText
                          text={card.name}
                          className="mr-2"
                          tooltipSide="top"
                        />
                      </div>
                      <p className="text-sm text-gray-600 dark:text-gray-500 mb-4 line-clamp-3 whitespace-pre-line break-words">
                        {card.description}
                      </p>
                      {loadingId === card.id && isLoadingFile && (
                        <div className="text-sm flex items-center text-gray-600 dark:text-gray-500">
                          Exporting:
                          <Loader2Icon
                            size={20}
                            className="animate-spin block mx-2"
                            style={{ transformOrigin: "50% 50%" }}
                          />
                        </div>
                      )}
                      <div className="mt-auto flex flex-col lg:flex-row lg:items-center lg:justify-between gap-2 w-full">
                        <div className="mt-auto flex items-center gap-2 w-full justify-between">
                          <div className="flex items-center text-xs text-gray-600 dark:text-gray-500 gap-1">
                            <p>{card.n_action_packages} action packages</p>
                            <p>Version {card.version}</p>
                          </div>
                          <div className="flex justify-between items-center">
                            <Popover
                              open={isPopoverOpen(card.id)}
                              onOpenChange={(open) =>
                                setPopoverOpen(card.id, open)
                              }>
                              <PopoverTrigger asChild>
                                <Button
                                  variant="outline"
                                  className="mr-2 rounded-full"
                                  disabled={
                                    loadingId === card.id && isLoadingFile
                                  }
                                  size="icon">
                                  <MoreHorizontal className="h-4 w-4" />
                                </Button>
                              </PopoverTrigger>
                              <PopoverContent className="w-80 p-4">
                                {/* Edit */}
                                <div
                                  onClick={() => handleShowDiaLogEdit(card.id)}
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
                                <div className="flex items-start space-x-2 hover:bg-gray-100 p-3 rounded-md cursor-pointer">
                                  <Package className="w-4 h-4 text-gray-700 mt-1" />
                                  <div
                                    onClick={() =>
                                      handleExport(card.id, card.name)
                                    }>
                                    <div className="text-sm font-semibold text-gray-900">
                                      Export
                                    </div>
                                    <div className="text-xs text-gray-500">
                                      Create Agent Package Zip file
                                    </div>
                                  </div>
                                </div>

                                {/* Divider Line */}
                                <div className="border-t my-1" />

                                {/* Set Template */}
                                <div
                                  onClick={() =>
                                    handleSetTemplate(card.id, card.is_template)
                                  }
                                  className="flex items-center justify-between hover:bg-gray-100 p-3 rounded-md cursor-pointer">
                                  <div className="flex items-start space-x-2">
                                    {card.is_template ? (
                                      <BookmarkMinus className="w-4 h-4 text-gray-700 mt-1" />
                                    ) : (
                                      <BookmarkPlus className="w-4 h-4 text-gray-700 mt-1" />
                                    )}
                                    <div>
                                      <div className="text-sm font-semibold text-gray-900">
                                        {card.is_template
                                          ? "Unset Template"
                                          : "Set Template"}
                                      </div>
                                      <div className="text-xs text-gray-500">
                                        {card.is_template
                                          ? "Unset this agent as a template"
                                          : "Set this agent as a template"}
                                      </div>
                                    </div>
                                  </div>
                                </div>

                                {/* Divider Line */}
                                <div className="border-t my-1" />

                                {/* Delete */}
                                <DialogConfirm
                                  type="delete"
                                  open={isDeleteDialogOpen(card.id)}
                                  onOpenChange={(open) =>
                                    setDeleteDialogOpen(card.id, open)
                                  }
                                  isLoading={isPending}
                                  title="Delete Conversational Agent"
                                  description="Are you sure you want to delete this conversation agent?"
                                  confirmText="Delete"
                                  cancelText="Cancel"
                                  onCancel={() =>
                                    setDeleteDialogOpen(card.id, false)
                                  }
                                  onConfirm={() => handleDeleteAgent(card.id)}
                                  triggerElement={
                                    <div className="flex items-start space-x-2 hover:bg-red-50  dark:hover:bg-red-900/30 p-3 rounded-md cursor-pointer">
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

                            <Link href={`/conversational-agents/${card.id}`}>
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
                    </div>
                  ))}
                </div>
              )}
            </InfiniteScroll>
          </div>
          <CreateAgentDialog
            type={LABEL_AGENT.TYPE_CONVERSATION}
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
              type={LABEL_AGENT.CONVERSATION}
              onOpenChange={setShowEditModal}
              onClose={() => {
                setShowEditModal(false);
              }}
              setIsLoadingCreate={setIsLoadingCreate}
              onCloseNewAgent={() => false}
              id={idItemAgent}
            />
          )}
        </div>
      )}
    </>
  );
}
