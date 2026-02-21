"use client";

import React, { useState, useCallback } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Icon } from "@/components/ui/icon";
import { ChevronsRight, FileDown, MessageSquare } from "lucide-react";
import { CreateAgentProps } from "@/types/agent";
import CreateAgentOptionDiaLog from "./create-agent-option";
import { LABEL_AGENT } from "@/constants";
import ImportAgentDialog from "./import-agent";

const CreateAgentDialog: React.FC<CreateAgentProps> = ({
  type,
  openDialogAgent,
  onOpenChangeAgent,
  setIsLoadingCreate,
}) => {
  const [showCrAgentOptionModal, setShowCrAgentOptionModal] =
    useState<boolean>(false);
  const [agentOptionName, setAgentOptionName] = useState<string>("");
  const [showImportDialog, setShowImportDialog] = useState<boolean>(false);

  const handleOpenAgentOptionDialog = useCallback((name: string) => {
    setAgentOptionName(name);
    setShowCrAgentOptionModal(true);
  }, []);

  const handleCloseAgentOptionDialog = useCallback(() => {
    setShowCrAgentOptionModal(false);
    setAgentOptionName("");
  }, []);

  // Handle when the CreateAgentOptionDiaLog changes its open state
  const handleAgentOptionDialogChange = useCallback((open: boolean) => {
    setShowCrAgentOptionModal(open);
    if (!open) {
      setAgentOptionName("");
    }
  }, []);

  return (
    <Dialog open={openDialogAgent} onOpenChange={onOpenChangeAgent}>
      <DialogContent
        className="max-w-[calc(100%-1rem)] sm:max-w-2xl"
        aria-describedby="create-agent-modal-description"
      >
        <DialogHeader className="mb-6">
          <DialogTitle className="text-2xl font-semibold text-gray-800 dark:text-gray-300 text-center">
            {!type
              ? "Create New Agent"
              : type === LABEL_AGENT.TYPE_WORKER
                ? "Create New Worker Agent"
                : "Create New Conversational Agent"}
          </DialogTitle>
          <DialogDescription
            id="create-agent-modal-description"
            className="sr-only"
          >
            Choose to import an agent from a file or create a new agent from
            scratch, selecting between a conversational or worker type.
          </DialogDescription>
        </DialogHeader>

        <div
          className={`grid gap-x-6 gap-y-8 text-center ${type ? "grid-cols-2" : "grid-cols-3"
            }`}
        >
          {/* Import From File Option */}
          <div
            className="flex flex-col items-center group"
          // Consider adding an onClick handler here when functionality is ready
            onClick={() => {
              setShowImportDialog(true);
              setAgentOptionName("");
            }}
          >
            <div className="cursor-pointer flex items-center justify-center p-6 border border-gray-200 rounded-lg group-hover:shadow-md w-full h-32 mb-2">
              <div className="bg-gray-100 rounded-full p-4">
                <Icon className="text-gray-600 dark:text-gray-500" icon={FileDown} />
              </div>
            </div>
            <h3 className="text-lg font-medium text-gray-700">Import</h3>
            <p className="text-sm text-gray-500">From file</p>
          </div>

          {/* Conversational Option */}
          {(!type || type === LABEL_AGENT.TYPE_CONVERSATION) && (
            <div className="flex flex-col items-center group">
              <div
                onClick={() =>
                  handleOpenAgentOptionDialog(LABEL_AGENT.TYPE_CONVERSATION)
                }
                className="cursor-pointer flex items-center justify-center p-6 border border-gray-200 rounded-lg group-hover:shadow-md w-full h-32 mb-2"
              >
                <div className="bg-gray-100 rounded-full p-4">
                  <Icon className="text-gray-600 dark:text-gray-500" icon={MessageSquare} />
                </div>
              </div>
              <h3 className="text-lg font-medium text-gray-700">
                Conversational
              </h3>
              <p className="text-sm text-gray-500">
                Engage users through conversation
              </p>
            </div>
          )}

          {/* Worker Option */}
          {(!type || type === LABEL_AGENT.TYPE_WORKER) && (
            <div className="flex flex-col items-center group">
              <div
                onClick={() =>
                  handleOpenAgentOptionDialog(LABEL_AGENT.TYPE_WORKER)
                }
                className="cursor-pointer flex items-center justify-center p-6 border border-gray-200 rounded-lg group-hover:shadow-md w-full h-32 mb-2"
              >
                <div className="bg-gray-100 rounded-full p-4">
                  <Icon className="text-gray-600 dark:text-gray-500" icon={ChevronsRight} />
                </div>
              </div>
              <h3 className="text-lg font-medium text-gray-700">Worker</h3>
              <p className="text-sm text-gray-500">
                Automate and manage business processes
              </p>
            </div>
          )}
        </div>
      </DialogContent>
      <ImportAgentDialog
        open={showImportDialog}
        onOpenChange={setShowImportDialog}
        onCloseNewAgent={onOpenChangeAgent}
        onClose={() => {
          setShowImportDialog(false);
        }}
      />
      {agentOptionName && (
        <CreateAgentOptionDiaLog
          name={agentOptionName}
          type={String(agentOptionName)}
          setIsLoadingCreate={setIsLoadingCreate}
          openDialog={showCrAgentOptionModal}
          onOpenChange={handleAgentOptionDialogChange}
          onClose={handleCloseAgentOptionDialog}
          onCloseNewAgent={onOpenChangeAgent}
        />
      )}
    </Dialog>
  );
};

export default CreateAgentDialog;
