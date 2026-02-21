/* eslint-disable jsx-a11y/alt-text */
import React, { useState } from "react";
import { Image } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogOverlay,
  DialogTitle,
} from "@/components/ui/dialog";
import { LinkImageDialogProps } from "@/types/agent";



const ImageUploadModal: React.FC<LinkImageDialogProps> = ({
  isOpen,
  onClose,
  onConfirm,
	onOpenChange,
  initialUrl = "",
}) => {
  const [url, setUrl] = useState<string>(initialUrl);

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (url.trim()) {
      onConfirm(url.trim());
      handleClose();
    }
  };

  const handleClose = () => {
    onClose();
    setUrl("");
  };

  if (!isOpen) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogOverlay className="fixed inset-0 bg-black/50 backdrop-blur-sm" />
      <DialogContent
        onInteractOutside={(e) => e.preventDefault()}
        className="[&_[aria-label=Close]]:hidden [&_button.absolute]:hidden [&_.radix-dialog-overlay]:bg-black/50"
      >
        <DialogTitle></DialogTitle>

        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <Image className="w-5 h-5 text-primary" />
            <h3 className="text-lg font-semibold text-gray-900">
              Insert Image
            </h3>
          </div>
        </div>

        <div>
          <div className="mb-4">
            <label
              htmlFor="image-url"
              className="block text-sm font-medium text-gray-700 mb-2"
            >
              Image URL
            </label>
            <input
              id="image-url"
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleSubmit(e);
                }
              }}
              placeholder="https://example.com/image.jpg"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
              autoFocus
            />
          </div>

          <div className="flex gap-3 justify-end">
            <button
              type="button"
              onClick={handleClose}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 dark:hover:bg-gray-800 rounded-md transition-colors"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSubmit}
              disabled={!url.trim()}
              className="px-4 py-2 text-sm font-medium text-white bg-primary hover:bg-primary/90 disabled:bg-gray-300 dark:bg-gray-800 disabled:cursor-not-allowed rounded-md transition-colors"
            >
              Insert Image
            </button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ImageUploadModal;
