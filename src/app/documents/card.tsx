"use client";
import React, { useCallback, useState } from "react";
import { Button } from "@/components/ui/button";
import { Trash2, ArrowRight, CircleAlert, MoreHorizontal, Package, Loader2Icon } from "lucide-react";
import { DocumentTypeApiItem } from "@/types/document-type";
import { useRouter } from "next/navigation";
import { useTabStore } from "@/lib/store/document-content-tab";
import { DOCUMENT_CONTENT_TAB } from "@/constants";
import { useDeleteDtById, useExportDocumentType } from "./hooks/use-document-type";
import DialogConfirm from "@/components/custom/dialog-confirm";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

const DocumentCard: React.FC<DocumentTypeApiItem> = ({
  dt_id,
  dt_name,
  total,
  total_need_training,
  total_failed,
}) => {
  const router = useRouter();
  const [deleteDialogStates, setDeleteDialogStates] = useState<
    Record<string, boolean>
  >({});
  const { setDefaultTab } = useTabStore();
  const { deleteDtByIdMutate, isPending } = useDeleteDtById();
  const [triggerExport, setTriggerExport] = useState<boolean>(false);
  const { isLoadingFile } = useExportDocumentType(dt_id, dt_name, triggerExport);
  const [open, setOpen] = useState(false);

  // Navigate to the document type content page
  const navigateTo = (tab: string) => {
    setDefaultTab(tab);
    router.push(`/documents/${dt_id}/content`);
  };
  const handleDeleteAgent = (id: string) => {
    deleteDtByIdMutate(id);
    setDeleteDialogStates((prev) => ({
      ...prev,
      [id]: false,
    }));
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
  const handleExport = useCallback(() => {
    if (!dt_id) return;
    setOpen(false)
    setTriggerExport(true);
    /* eslint-disable react-hooks/exhaustive-deps */
  }, [dt_id, dt_name]);
  return (
    <div className="border rounded-xl p-4 shadow-sm bg-white flex flex-col justify-between min-h-[220px]">
      <div className="flex flex-col gap-1">
        <div className="text-lg font-semibold text-gray-800 dark:text-gray-300 mb-2 truncate">
          {dt_name}
        </div>
        <div className="text-sm text-gray-600 dark:text-gray-500">Total Documents: {total}</div>
        <div className="text-sm text-gray-600 dark:text-gray-500">
          Documents Need Training: {total_need_training}
        </div>
        <div
          className={`text-sm flex items-center gap-1 ${total_failed > 0 ? "text-red-500" : "text-gray-600 dark:text-gray-500"
            }`}
        >
          Failures: {total_failed}
          {total_failed > 0 && (
            <CircleAlert size={18} className="text-red-500" />
          )}
        </div>
        {isLoadingFile && <div className="text-sm flex items-center text-gray-600 dark:text-gray-500">
          Exporting:
          <Loader2Icon
            size={20}
            className="animate-spin block mx-2"
            style={{ transformOrigin: "50% 50%" }}
          />
        </div>}
      </div>

      <div className="flex justify-end gap-1 mt-4">
        <Popover open={open} onOpenChange={(val) => {
          setOpen(val);
          if (!val) {
            setTriggerExport(false);
          }
        }}>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              className="mr-2 rounded-full"
              size="icon"
              disabled={isLoadingFile}
            >
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-80 p-4">
            {/* Export */}
            <div
              className="flex items-center justify-between hover:bg-gray-100 p-3 rounded-md cursor-pointer"
            >
              <div className="flex items-start space-x-2">
                <Package className="w-4 h-4 text-gray-700 mt-1" />
                <div onClick={() => handleExport()}>
                  <div className="text-sm font-semibold text-gray-900">
                    Export
                  </div>
                  <div className="text-xs text-gray-500">
                    Create Document Type Package Json file
                  </div>
                </div>
              </div>
            </div>
            {/* Divider Line */}
            <div className="border-t my-1" />
            <DialogConfirm
              type="delete"
              open={isDeleteDialogOpen(dt_id)}
              onOpenChange={(open) => setDeleteDialogOpen(dt_id, open)}
              isLoading={isPending}
              title="Delete Document"
              description="Are you sure you want to delete this document?"
              confirmText="Delete"
              cancelText="Cancel"
              onCancel={() => setDeleteDialogOpen(dt_id, false)}
              onConfirm={() => handleDeleteAgent(dt_id)}
              triggerElement={
                <div className="flex items-start space-x-2 hover:bg-red-50 dark:hover:bg-red-900/30 p-3 rounded-md cursor-pointer">
                  <Trash2 className="w-4 h-4 text-red-600 mt-1" />
                  <div>
                    <div className="text-sm font-semibold text-red-600">
                      Delete
                    </div>
                    <div className="text-xs text-red-400">
                      Permanently remove this document type
                    </div>
                  </div>
                </div>
              }
            />
          </PopoverContent>
        </Popover>


        <Button
          variant="outline"
          className="text-sm px-3 flex-shrink-0"
          onClick={() => navigateTo(DOCUMENT_CONTENT_TAB.CONFIGURATION)}
        >
          Configure
        </Button>
        <Button
          variant="default"
          className="text-sm px-3 flex-shrink-0"
          onClick={() => navigateTo(DOCUMENT_CONTENT_TAB.DASHBOARD)}
        >
          Dashboard
          <ArrowRight className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
};

export default DocumentCard;
