"use client";
import React from "react";
import { Input } from "@/components/ui/input";
import { getFileExtension, getFileIcon, getMimeTypeFromExtension } from "@/utils/helper-file";
import { ArrowRight, CircleCheck, CircleX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { useKbDocumentDetail } from "../hooks/use-knowledge-type"
import { INDEX_METHOD } from "@/constants";
import LoadingContent from "@/components/custom/loading-content";
import { ExecuteFinishId } from "@/types/knowledge";
import { capitalizeWords } from "@/utils/format-text";
import { Spinner } from "@/components/ui/spinner";
import { useKnowledgeStream } from "../knowledge-stream";

export default function ExecuteFinish({ id, docId }: ExecuteFinishId) {
  const router = useRouter();
  const { data: createdKnowledge, isLoading } = useKbDocumentDetail(String(id), String(docId));
  const nextPage = () => {
    router.push(`/knowledge/${createdKnowledge?.id}/content/documents`);
  };
  const checkUrl = window.location.href.endsWith("add-file")
  const ext = getFileExtension(createdKnowledge?.document_name)
  const mime = getMimeTypeFromExtension(ext);
  const stateUpdates = useKnowledgeStream(id);
  const currentDocState = stateUpdates[docId];
  return (
    <div>
      {isLoading ? (
        <div className="col-span-full flex justify-center items-center h-[calc(100vh-125px)]">
          <LoadingContent />
        </div>
      ) : (
        <div className="flex justify-center">
          <div className="w-[600px]">
            <div className="font-semibold text-xl">🎉 {!checkUrl ? 'Knowledge created' : 'Document uploaded'}</div>
            <p className="text-sm">We automatically named the Knowledge, you can modify it at any time.</p>
            <div className="mt-3 border-b-1 pb-5">
              <h3 className="font-semibold text-gray-900 text-sm mb-3">Knowledge Name</h3>
              <Input
                type="text"
                id="name"
                value={createdKnowledge?.name || ""}
                readOnly
                className="w-full pr-3 py-3 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 sm:text-sm pointer-events-none select-none opacity-60"
                placeholder="Enter knowledge name"
              />
            </div>
            <div className="mt-5 border-b-1 pb-5">
              <h3 className="font-semibold text-gray-900 text-sm mb-3">
                {currentDocState?.status === "Success" ? (
                  "Embedding completed"
                ) : currentDocState?.status === "Fail" || currentDocState?.status === "Failed" ? (
                  "Embedding failed"
                ) : (
                  <span className="flex items-center gap-2">
                    <Spinner /> Embedding Processing...
                  </span>
                )}
              </h3>
              <div className="flex items-center justify-between rounded-lg border p-1.5 gap-7">
                <div className="flex items-center gap-2 min-w-0 flex-1">
                  {getFileIcon(mime)}
                  <span className="break-words text-sm text-gray-800">
                    {createdKnowledge?.document_name}
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="flex-shrink-0 text-[12px] text-primary border border-primary rounded px-1">
                    Standard
                  </span>
                  {currentDocState?.status === "Success" ? (
                    <CircleCheck size={20} className="text-green-500 flex-shrink-0" />
                  ) : currentDocState?.status === "Fail" || currentDocState?.status === "Failed" ? (
                    <CircleX size={20} className="text-red-500 flex-shrink-0" />
                  ) : (
                    <span className="text-sm font-medium flex-shrink-0">
                      {Math.round((Number(currentDocState?.loading_percent ?? 0)) * 100)}%
                    </span>
                  )}
                </div>
              </div>

            </div>
            <div className="mt-5 space-y-2 text-sm">
              <div className="grid grid-cols-2">
                <span className="text-gray-500">Chunking Setting</span>
                <span className="font-normal">{createdKnowledge?.chunking_mode.split("_")
                  .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
                  .join(" ")}</span>
              </div>
              <div className="grid grid-cols-2">
                <span className="text-gray-500">Maximum Chunk Length</span>
                <span className="font-normal">{createdKnowledge?.chunking_length}</span>
              </div>
              <div className="grid grid-cols-2">
                <span className="text-gray-500">Index Method</span>
                <span className="flex items-center gap-1 font-normal">
                  💠 {createdKnowledge?.engine === INDEX_METHOD.POSTGRESQL ? "PGVector" : "Chroma"}
                </span>
              </div>
              <div className="grid grid-cols-2">
                <span className="text-gray-500">Retrieval Setting</span>
                <span className="flex items-center gap-1 font-normal">
                  🟪 {capitalizeWords(createdKnowledge?.settings.retrieval_mode.search_method || '')}
                </span>
              </div>
            </div>
            <div className="mt-10">
              <Button onClick={nextPage}
                className="flex items-center gap-2 !px-[20px]"
                disabled={currentDocState?.status !== "Success" && currentDocState?.status !== "Failed"}
              >
                Go to document <ArrowRight size={16} />
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

