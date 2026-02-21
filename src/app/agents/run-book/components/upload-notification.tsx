import React from "react";
import { CheckCircle, XCircle, FileText } from "lucide-react";
import { LinkImageDialogPropsNotification } from "@/types/agent";
import { STATUS_CHAT } from "@/constants";

const UploadNotification: React.FC<LinkImageDialogPropsNotification> = ({
  dialog,
  onClose,
}) => {
  if (!dialog) return null;

  return (
    <div className="fixed inset-0 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-sm w-full mx-4 transform transition-all duration-200 ease-out animate-in zoom-in-95">
        {/* Header */}
        <div
          className={`
          p-4 rounded-t-lg flex items-center gap-3
          ${
            dialog.type === STATUS_CHAT.SUCCESS
              ? "bg-primary/10 border-b border-primary"
              : "bg-red-50 border-b border-red-200"
          }
        `}
        >
          {dialog.type === STATUS_CHAT.SUCCESS ? (
            <CheckCircle size={24} className="text-primary" />
          ) : (
            <XCircle size={24} className="text-red-600" />
          )}
          <h3
            className={`
            font-medium text-lg
            ${
              dialog.type === STATUS_CHAT.SUCCESS
                ? "text-primary"
                : "text-red-800"
            }
          `}
          >
            {dialog.type === STATUS_CHAT.SUCCESS ? "Success" : "Error"}
          </h3>
        </div>

        {/* Content */}
        <div className="p-4">
          <p className="text-gray-700 mb-3">{dialog.message}</p>
          {dialog.fileName && (
            <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-500 mb-3 p-2 bg-gray-50 rounded">
              <FileText size={16} />
              <span className="truncate">{dialog.fileName}</span>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t bg-gray-50 rounded-b-lg">
          <button
            onClick={onClose}
            className={`
              w-full py-2 px-4 rounded font-medium transition-colors duration-200
              ${
                dialog.type === "success"
                  ? "bg-primary hover:bg-primary/80 text-white"
                  : "bg-red-600 hover:bg-red-700 text-white"
              }
            `}
          >
            OK
          </button>
        </div>
      </div>
    </div>
  );
};

export default UploadNotification;
