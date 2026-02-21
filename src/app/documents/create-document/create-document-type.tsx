"use client";

import React from "react";
import {
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogOverlay,
  DialogTitle,
} from "@/components/ui/dialog";
import { Icon } from "@/components/ui/icon";
import { FileDown, Plus } from "lucide-react";
import { CreateDocumentTypeDialogProps } from "@/types/document-type";
import { cn } from "@/lib/utils";

const CreateDocumentTypeDialog: React.FC<CreateDocumentTypeDialogProps> = ({
  onOpenNewDocumentTypeDialog,
  onImportFromFile,
}) => {
  return (
    <>
      <DialogOverlay
        className={cn("fixed inset-0 z-50 bg-black/50 pointer-events-none")}
      />
      <DialogContent
        className="sm:max-w-2xl"
        aria-describedby="create-type-modal-description"
        onInteractOutside={(e) => e.preventDefault()}>
        <DialogHeader className="mb-6">
          <DialogTitle className="text-2xl font-semibold text-gray-800 dark:text-gray-300 text-center">
            Create Document Type
          </DialogTitle>
          <DialogDescription
            id="create-type-modal-description"
            className="sr-only">
            Choose to import a document type from a file or create a new
            document type from scratch.
          </DialogDescription>
        </DialogHeader>

        {/* Grid for layout options */}
        <div className="grid grid-cols-2 gap-x-6 gap-y-8 text-center">
          {/* Import From File Option */}
          <div
            className="flex flex-col items-center group"
            onClick={onImportFromFile} // Add this when functionality is ready
          >
            <div className="cursor-pointer flex items-center justify-center p-6 border border-gray-200 rounded-lg group-hover:shadow-md w-full h-32 mb-2">
              {/* Icon itself, ensures it's centered within this box */}
              <div className="bg-gray-100 rounded-full p-4">
                <Icon
                  className="text-gray-600 dark:text-gray-500"
                  icon={FileDown}
                />
              </div>
            </div>
            <h3 className="text-lg font-medium text-gray-700">Import</h3>
            <p className="text-sm text-gray-500">From file</p>
          </div>

          {/* New Document Type Option */}
          <div className="flex flex-col items-center group">
            <div
              onClick={onOpenNewDocumentTypeDialog}
              className="cursor-pointer flex items-center justify-center p-6 border border-gray-200 rounded-lg group-hover:shadow-md w-full h-32 mb-2">
              {/* Icon itself */}
              <div className="bg-gray-100 rounded-full p-4">
                <Icon
                  className="text-gray-600 dark:text-gray-500"
                  icon={Plus}
                />
              </div>
            </div>
            <h3 className="text-lg font-medium text-gray-700">
              New Document Type
            </h3>
            <p className="text-sm text-gray-500">Create new document type</p>
          </div>
        </div>
        {/* No explicit DialogFooter needed unless custom buttons are required here */}
      </DialogContent>
    </>
  );
};

export default CreateDocumentTypeDialog;
