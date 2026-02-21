"use client";

import { useState, useCallback, useEffect } from "react";
import { Button } from "@/components/ui/button";

import {
  Trash2,
  Search,
  Zap,
  Settings,
  RefreshCcw,
  Loader2Icon,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  ActionServiceListResponse,
  ActionItem,
  MCPServerConfigRequest,
  MCPServerAdvancedConfigsHttp,
  MCPServerAdvancedConfigsStdio,
} from "@/types/actions";
import {
  useCreateActionMCPServer,
  useDeleteActionMCPServer,
  useGetActionMCPServerById,
  useGetActionMCPServerList,
  useImportActionMCPServer,
  useUpdateActionMCPServer,
  useRefreshActionMCPServer,
} from "./hooks/use-actions";
import DialogConfirm from "@/components/custom/dialog-confirm";
import LoadingContent from "@/components/custom/loading-content";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import AddMCPServerForm from "./components/add-mcp-server-form";
import ImportMCPServerForm from "./components/import-mcp-server-form";

// Constants for error messages
const ERROR_MESSAGES = {
  HTTP_CONNECTION_FAILED:
    "Connection Failed: Unable to connect to the MCP Server. Please verify the server URL and authentication details are correct and that the server is online.",
  STDIO_SCRIPT_FAILED:
    "Script Launch Failed: The specified script's process could not be started or initialized via stdio. Please ensure the script file is valid and runnable.",
} as const;

export default function ActionsPage() {
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isImportDialogOpen, setIsImportDialogOpen] = useState(false);
  const [expandedServices, setExpandedServices] = useState<
    Record<string, boolean>
  >({});
  const [deleteDialogOpen, setDeleteDialogOpen] = useState<
    Record<string, boolean>
  >({});

  const [id, setId] = useState<string | undefined>(undefined);
  const { data: actionMCPServerByIdData } = useGetActionMCPServerById(id);
  const { createActionMCPServerMutate, isPending } = useCreateActionMCPServer();
  const { importActionMCPServerMutate, isPending: isImportPending } =
    useImportActionMCPServer();

  const {
    updateActionMCPServerMutate,
    isPending: isUpdatePending,
    updateActionMCPServerStdioMutate,
    isPendingStdio: isUpdateStdioPending,
  } = useUpdateActionMCPServer(id);

  const { refreshActionMCPServerMutate, isRefreshPending, refreshingId } =
    useRefreshActionMCPServer();
  const { deleteActionMCPServerMutate, isPending: isDeletePending } =
    useDeleteActionMCPServer();
  const {
    data: actionMCPServerList,
    setSearchParams,
    isLoading: isLoadingList,
    isDebouncing,
    searchParams,
  } = useGetActionMCPServerList();

  const openEditMode = useCallback((serviceId: string) => {
    setId(serviceId);
  }, []);

  // Open appropriate modal when edit data is loaded
  useEffect(() => {
    if (id && actionMCPServerByIdData) {
      if (actionMCPServerByIdData.transport === "streamable_http") {
        setIsAddDialogOpen(true);
      } else if (actionMCPServerByIdData.transport === "stdio") {
        setIsImportDialogOpen(true);
      }
    }
  }, [id, actionMCPServerByIdData]);

  // Handle modal close events
  const handleAddDialogClose = useCallback((open: boolean) => {
    setIsAddDialogOpen(open);
    if (!open) {
      // Delay resetting id to avoid flash of content change
      setTimeout(() => {
        setId(undefined);
      }, 150); // Small delay to let modal close animation complete
    }
  }, []);

  const handleImportDialogClose = useCallback((open: boolean) => {
    setIsImportDialogOpen(open);
    if (!open) {
      // Delay resetting id to avoid flash of content change
      setTimeout(() => {
        setId(undefined);
      }, 150); // Small delay to let modal close animation complete
    }
  }, []);

  // Handle form submissions
  const handleAddSubmit = useCallback(
    (data: MCPServerConfigRequest) => {
      if (id) {
        updateActionMCPServerMutate(data).then(() => {
          setIsAddDialogOpen(false);
          setId(undefined);
        });
      } else {
        createActionMCPServerMutate(data).then(() => {
          setIsAddDialogOpen(false);
        });
      }
    },
    [createActionMCPServerMutate, updateActionMCPServerMutate, id]
  );

  const handleImportSubmit = useCallback(
    (payload: { data: MCPServerConfigRequest; file: File }) => {
      if (id) {
        updateActionMCPServerStdioMutate(payload).then(() => {
          setIsImportDialogOpen(false);
          setId(undefined);
        });
      } else {
        importActionMCPServerMutate(payload).then(() => {
          setIsImportDialogOpen(false);
        });
      }
    },
    [importActionMCPServerMutate, updateActionMCPServerStdioMutate, id]
  );

  const toggleActions = useCallback((serviceId: string) => {
    setExpandedServices((prev) => ({
      ...prev,
      [serviceId]: !prev[serviceId],
    }));
  }, []);

  return (
    <div className="container mx-auto p-10 space-y-6">
      <div className="flex items-center justify-center">
        <div className="flex flex-col items-center gap-2 w-full">
          <div className="flex items-center gap-2">
            <Zap size={40} strokeWidth={2} color="#1a5c78" />
            <div className="text-4xl font-bold text-gray-800 dark:text-gray-300">Actions</div>
          </div>
          <div className="text-gray-600 dark:text-gray-500">
            Connect your AI Agents to enterprise tools and systems.
          </div>
          <div className="relative w-1/2 flex justify-center">
            <Search
              size={16}
              className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
            />
            <Input
              className="rounded-md pl-10 w-full"
              type="text"
              name="search"
              value={searchParams}
              placeholder="Search by name or description"
              onChange={(e) => {
                setSearchParams(e.target.value);
              }}
            />
            {isDebouncing && (
              <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
                <div className="animate-spin h-4 w-4 border-2 border-gray-400 border-t-transparent rounded-full"></div>
              </div>
            )}
          </div>
        </div>
      </div>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <img src="/images/mcp.svg" alt="MCP Server" className="h-4 w-4" />
          <span className="text-base font-semibold">MCP Servers</span>
        </div>
        <div className="flex items-center gap-2">
          <ImportMCPServerForm
            isOpen={isImportDialogOpen}
            onOpenChange={handleImportDialogClose}
            onSubmit={handleImportSubmit}
            isImportPending={isImportPending}
            isUpdateStdioPending={isUpdateStdioPending}
            editData={
              id &&
              actionMCPServerByIdData &&
              actionMCPServerByIdData.transport === "stdio"
                ? {
                    id,
                    name: actionMCPServerByIdData.name,
                    description: actionMCPServerByIdData.description,
                    transport: actionMCPServerByIdData.transport,
                    version: actionMCPServerByIdData.version,
                    advanced_configs:
                      actionMCPServerByIdData.advanced_configs as MCPServerAdvancedConfigsStdio,
                  }
                : undefined
            }
          />
          <AddMCPServerForm
            isOpen={isAddDialogOpen}
            onOpenChange={handleAddDialogClose}
            onSubmit={handleAddSubmit}
            isPending={isPending}
            isUpdatePending={isUpdatePending}
            editData={
              id &&
              actionMCPServerByIdData &&
              actionMCPServerByIdData.transport === "streamable_http"
                ? {
                    id,
                    name: actionMCPServerByIdData.name,
                    description: actionMCPServerByIdData.description,
                    transport: actionMCPServerByIdData.transport,
                    version: actionMCPServerByIdData.version,
                    advanced_configs:
                      actionMCPServerByIdData.advanced_configs as MCPServerAdvancedConfigsHttp,
                  }
                : undefined
            }
          />
        </div>
      </div>
      <div className="border-b"></div>
      {isLoadingList ? (
        <div className="h-[55vh]">
          <LoadingContent />
        </div>
      ) : (
        <div className="grid gap-4">
          {actionMCPServerList &&
            actionMCPServerList?.map((service: ActionServiceListResponse) => (
              <div
                key={service.id}
                className="rounded-2xl border bg-card shadow-sm hover:shadow-md transition-shadow">
                <div className="flex gap-4 p-4">
                  {/* Service Icon */}
                  <div className="flex-1 flex justify-between flex-col">
                    <div className="flex-1 flex justify-between gap-4 items-center">
                      <div className="flex items-center gap-2 p-2 rounded-xl border">
                        <img
                          src="/images/mcp.svg"
                          alt="MCP Server"
                          className="h-6 w-6 dark:invert"
                        />
                      </div>
                      <div className="flex gap-4 items-center flex-1">
                        {/* Service Info */}
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <div className="font-semibold text-base text-gray-800 dark:text-gray-300">
                              <span className="flex items-center gap-2 break-all break-words whitespace-normal">
                                {service.name}
                              </span>
                            </div>
                          </div>
                          <div className="text-sm text-gray-600 dark:text-gray-500 break-words break-all whitespace-normal">
                            {service.description}
                          </div>
                        </div>
                      </div>
                      {/* Controls */}
                      <div className="flex gap-3 items-center">
                        {/* Edit Button */}
                        {isRefreshPending && refreshingId === service.id ? (
                          <div className="flex items-center gap-1">
                            <Loader2Icon
                              size={14}
                              className="animate-spin block mx-auto"
                              style={{ transformOrigin: "50% 50%" }}
                            />
                            <span className="text-sm text-gray-600 dark:text-gray-500">
                              Loading MCP Server
                            </span>
                          </div>
                        ) : (
                          <>
                            <div className="flex items-center gap-1">
                              <Zap className="h-4 w-4" />
                              <span className="text-sm">
                                {service.status ? (
                                  <span>{service.total_tools}</span>
                                ) : (
                                  <span className="text-red-500">
                                    No tools available
                                  </span>
                                )}
                              </span>
                            </div>
                            <Button
                              className="w-15 hover:bg-transparent"
                              size={"default"}
                              variant={"ghost"}
                              onClick={() => toggleActions(service.id)}>
                              <div className="text-sm text-gray-600 dark:text-gray-500 border-b-2 border-gray-400 border-dotted cursor-pointer">
                                {expandedServices[service.id]
                                  ? "Hide All"
                                  : "View All"}
                              </div>
                            </Button>
                          </>
                        )}
                        <div className="h-full w-px bg-gray-300 dark:bg-gray-800"></div>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button
                              size="icon"
                              variant="outline"
                              onClick={() =>
                                refreshActionMCPServerMutate(service.id)
                              }>
                              <RefreshCcw className="h-4 w-4" />
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent side="top">
                            Refresh MCP Tools
                          </TooltipContent>
                        </Tooltip>
                        <Button
                          size="icon"
                          variant="outline"
                          onClick={() => openEditMode(service.id)}>
                          <Settings className="h-4 w-4" />
                        </Button>
                        {/* Delete Button */}
                        <DialogConfirm
                          type="delete"
                          open={deleteDialogOpen[service.id] || false}
                          onOpenChange={(open) =>
                            setDeleteDialogOpen((prev) => ({
                              ...prev,
                              [service.id]: open,
                            }))
                          }
                          isLoading={isDeletePending}
                          title="Delete Action Package"
                          description="Are you sure you want to delete this action package?"
                          confirmText="Delete"
                          cancelText="Cancel"
                          onConfirm={async () => {
                            try {
                              await deleteActionMCPServerMutate(service.id);
                              setDeleteDialogOpen((prev) => ({
                                ...prev,
                                [service.id]: false,
                              }));
                            } catch {
                              // Error handling is done in the hook
                            }
                          }}
                          triggerElement={
                            <Button variant="outline" size="icon">
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          }
                        />
                      </div>
                    </div>
                    {/* Expanded Actions List */}
                    <div
                      className={`overflow-hidden transition-all duration-300 ease-in-out ${
                        expandedServices[service.id]
                          ? "max-h-96 opacity-100 mt-2"
                          : "max-h-0 opacity-0"
                      }`}>
                      <div className="border-t py-2 flex gap-4">
                        {service.status ? (
                          <div className="flex gap-2">
                            <div className="flex mt-2 gap-2">
                              <Zap className="h-4 w-4" />
                              <span className="text-sm font-semibold">
                                Actions
                              </span>
                            </div>
                            <div className="flex flex-wrap gap-2">
                              {service.tools.map(
                                (action: ActionItem, index: number) => (
                                  <div
                                    key={index}
                                    className={`flex items-center p-2 rounded-lg border bg-gray-200transform transition-all duration-200 ease-in-out ${
                                      expandedServices[service.id]
                                        ? "translate-y-0 opacity-100"
                                        : "translate-y-2 opacity-0"
                                    }`}
                                    style={{
                                      transitionDelay: expandedServices[
                                        service.id
                                      ]
                                        ? `${index * 50}ms`
                                        : "0ms",
                                    }}>
                                    <div className="text-sm font-medium text-gray-600 dark:text-gray-500">
                                      {action.name}
                                    </div>
                                  </div>
                                )
                              )}
                            </div>
                          </div>
                        ) : (
                          <div
                            className={`text-sm text-gray-600 dark:text-gray-500 transform transition-all duration-300 ease-in-out ${
                              expandedServices[service.id]
                                ? "translate-y-0 opacity-100"
                                : "translate-y-2 opacity-0"
                            }`}>
                            {service.transport === "streamable_http"
                              ? ERROR_MESSAGES.HTTP_CONNECTION_FAILED
                              : ERROR_MESSAGES.STDIO_SCRIPT_FAILED}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
        </div>
      )}

      {/* Empty State */}
      {!isLoadingList &&
        actionMCPServerList &&
        actionMCPServerList.length === 0 && (
          <div className="flex items-center justify-center text-gray-500">
            <div className="text-center">
              {searchParams && searchParams.trim().length > 0 ? (
                <>
                  <p className="text-lg font-medium">No Actions Found</p>
                  <p className="text-sm mt-2">
                    No MCP Servers found matching &quot;{searchParams}&quot;
                  </p>
                </>
              ) : (
                <>
                  <p className="text-lg font-medium">No Actions Found</p>
                  <p className="text-sm mt-2">
                    Please add an MCP Server to get started
                  </p>
                </>
              )}
            </div>
          </div>
        )}
    </div>
  );
}
