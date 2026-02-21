"use client";

import { ReactNode } from "react";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { 
  Info,
  TriangleAlert,
  Trash2,
  CircleCheck,
} from "lucide-react";

export type DialogType = "delete" | "confirm" | "warning" | "notify";

export interface DialogConfirmProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  type?: DialogType;
  title?: string;
  description?: string | ReactNode;
  triggerElement?: ReactNode;
  confirmText?: string;
  cancelText?: string;
  onConfirm?: () => void;
  onCancel?: () => void;
  isLoading?: boolean;
  showCancel?: boolean;
  confirmVariant?: "default" | "destructive" | "outline" | "secondary" | "ghost" | "link";
  cancelVariant?: "default" | "destructive" | "outline" | "secondary" | "ghost" | "link";
}

const getDialogConfig = (type: Readonly<DialogType>) => {
  switch (type) {
    case "delete":
      return {
        icon: <Trash2 className="h-5 w-5 text-red-500" />,
        defaultTitle: "Delete Item",
        defaultDescription: "Are you sure you want to delete this item? This action cannot be undone.",
        confirmText: "Delete",
        confirmVariant: "destructive" as const,
        cancelText: "Cancel",
      };
    case "warning":
      return {
        icon: <TriangleAlert className="h-5 w-5 text-yellow-500" />,
        defaultTitle: "Warning",
        defaultDescription: "Please confirm your action before proceeding.",
        confirmText: "Continue",
        confirmVariant: "default" as const,
        cancelText: "Cancel",
      };
    case "confirm":
      return {
        icon: <CircleCheck className="h-5 w-5 text-green-500" />,
        defaultTitle: "Confirm Action",
        defaultDescription: "Are you sure you want to proceed with this action?",
        confirmText: "Confirm",
        confirmVariant: "default" as const,
        cancelText: "Cancel",
      };
    case "notify":
      return {
        icon: <Info className="h-5 w-5 text-blue-500" />,
        defaultTitle: "Notification",
        defaultDescription: "Please take note of this information.",
        confirmText: "OK",
        confirmVariant: "default" as const,
        cancelText: "Close",
      };
    default:
      return {
        icon: <Info className="h-5 w-5 text-blue-500" />,
        defaultTitle: "Confirm",
        defaultDescription: "Please confirm your action.",
        confirmText: "Confirm",
        confirmVariant: "default" as const,
        cancelText: "Cancel",
      };
  }
};

export default function DialogConfirm({
  open,
  onOpenChange,
  type = "confirm",
  title,
  description,
  triggerElement,
  confirmText,
  cancelText,
  onConfirm,
  onCancel,
  isLoading = false,
  showCancel = true,
  confirmVariant,
  cancelVariant = "outline",
}: DialogConfirmProps) {
  const config = getDialogConfig(type);

  const handleConfirm = () => {
    onConfirm?.();
  };

  const handleCancel = () => {
    onCancel?.();
  };

  const dialogContent = (
    <DialogContent className="sm:max-w-md">
      <DialogHeader>
        <DialogTitle className="flex items-center gap-2">
          {config.icon}
          {title || config.defaultTitle}
        </DialogTitle>
        <DialogDescription>
          {description || config.defaultDescription}
        </DialogDescription>
      </DialogHeader>      
      <DialogFooter className="sm:justify-end gap-2">
        {showCancel && (
          <DialogClose asChild>
            <Button 
              variant={cancelVariant} 
              onClick={handleCancel}
              disabled={isLoading}
            >
              {cancelText || config.cancelText}
            </Button>
          </DialogClose>
        )}
        <Button
          variant={confirmVariant || config.confirmVariant}
          onClick={handleConfirm}
          disabled={isLoading}
          loading={isLoading}
        >
          {confirmText || config.confirmText}
        </Button>
      </DialogFooter>
    </DialogContent>
  );

  if (triggerElement) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogTrigger asChild>
          {triggerElement}
        </DialogTrigger>
        {dialogContent}
      </Dialog>
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {dialogContent}
    </Dialog>
  );
} 