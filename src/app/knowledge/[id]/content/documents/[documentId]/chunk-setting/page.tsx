"use client";
import Economical from "@/app/knowledge/economical";
import HighQuality from "@/app/knowledge/hight-quality";
import { useKbDocumentDetail } from "@/app/knowledge/hooks/use-knowledge-type";
import LoadingContent from "@/components/custom/loading-content";
import { Button } from "@/components/ui/button";
import { DEFAULT_MAX_CHUNK, DEFAULT_OVERLAP, INDEX_METHOD } from "@/constants";
import { cn } from "@/lib/utils";
import { ContentChunk, UpdateDocumentRequest } from "@/types/knowledge";
import { getFileExtension, getFileIcon, getMimeTypeFromExtension } from "@/utils/helper-file";
import { CircleStop, SearchSlash } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import React, { useEffect, useState } from "react";
import { useUpdateDocumentKb } from "../../../hooks/use-kb-document";
import { Skeleton } from "@/components/ui/skeleton";
import ChunkSetting from "@/app/knowledge/chunk-setting";
import { cleanedText } from "@/utils/format-text";

export default function ChuckSettings() {
  const { id, documentId } = useParams()
  const [chooseMethod, setChooseMethod] = useState<string>(INDEX_METHOD.CHROMA);
  const [maxChunk, setMaxChunk] = useState<string>(`${DEFAULT_MAX_CHUNK}`);
  const [chunkOverlap, setChunkOverlap] = useState<string>(`${DEFAULT_OVERLAP}`)
  const { data, isLoading } = useKbDocumentDetail(String(id), String(documentId));
  const [dataChunk, setDataChunk] = useState<ContentChunk[]>([]);
  const [totalChuck, setTotalChuck] = useState<number>(0);
  const [chunkMode, setChunkMode] = useState<string>("sentence");
  const [loadingChunk, setLoadingChunk] = useState<boolean>(false);
  const [isPreviewDisabled, setIsPreviewDisabled] = useState<boolean>(false);
  const { saveDocumentByIdMutate, isSaveDocumentById } = useUpdateDocumentKb();

  const handleSaveProcess = async () => {
    try {
      const request: UpdateDocumentRequest = {
        chunking_mode: chunkMode,
        chunking_config: {
          chunk_length: Number(maxChunk),
          chunk_overlap: Number(chunkOverlap),
        }
      }
      await saveDocumentByIdMutate({
        id: String(id),
        doc_id: String(documentId),
        request,
      });
    } catch (err) {
      console.error('update document error:', err)
    }
  }
  useEffect(() => {
    if (data) {
      setChooseMethod(data.engine);
      setMaxChunk(String(data.chunking_length))
      setChunkMode(data.chunking_mode)
      setChunkOverlap(String(data.chunking_overlap))

    }
  }, [data]);

  const ext = getFileExtension(data?.document_name)
  return (
    <div>
      {isLoading ? (
        <div className="col-span-full flex justify-center items-center h-[calc(100vh-125px)]">
          <LoadingContent />
        </div>
      ) : (
        <div className="grid grid-cols-2 px-2 gap-6 h-[calc(100vh-121px)]">
          {/* Left: Settings */}
          <div className="flex flex-col gap-6 overflow-auto pr-3">
            {/* Chunk Settings */}
            <div className="border-b-1 pb-5">
              <h2 className="font-semibold text-lg mb-2">Chunk Settings</h2>
              <ChunkSetting
                setMaxChunk={setMaxChunk}
                setChunkOverlap={setChunkOverlap}
                setDataChunk={setDataChunk}
                setTotalChuck={setTotalChuck}
                setChunkMode={setChunkMode}
                chunkLength={maxChunk}
                chunkOverlap={chunkOverlap}
                chunkMode={chunkMode}
                isLoading={isSaveDocumentById}
                setLoadingChunk={setLoadingChunk}
                setIsPreviewDisabled={setIsPreviewDisabled}
              />
            </div>
            {/* Index Method */}
            <div className="border-b-1 pb-5">
              <h2 className="font-semibold text-lg mb-2">Index Method</h2>
              {chooseMethod === INDEX_METHOD.POSTGRESQL ? (
                <div
                  className={cn(
                    "w-full border rounded-xl flex items-start bg-white p-3 transition min-h-22 border-gray-300 pointer-events-none select-none opacity-60"
                  )}
                >
                  <div className="p-1.5 flex justify-center items-center rounded-sm bg-[#ebe6e7] dark:bg-[#333]">
                    <CircleStop size={16} />
                  </div>
                  <div className="ml-3">
                    <span className="font-medium text-sm pr-2">PGVector</span>
                    <span className="p-0.5 text-xs text-primary border border-primary rounded">RECOMMENDED</span>
                    <h3 className="text-xs text-gray-500">A vector-based indexing method designed for advanced semantic search and improved relevance in large-scale document retrieval.</h3>
                  </div>
                </div>
              ) : (
                <div
                  className={cn(
                    "w-full border rounded-xl flex items-start bg-white p-3 transition min-h-22 border-gray-300 pointer-events-none select-none opacity-60"
                  )}
                >
                  <div className="p-1.5 flex justify-center items-center rounded-sm bg-[#ebe6e7] dark:bg-[#333]">
                    <CircleStop size={16} />
                  </div>
                  <div className="ml-3">
                    <span className="font-medium">Chroma</span>
                    <h3 className="text-xs text-gray-500">A lightweight keyword-based indexing method that offers fast setup and efficiency, suitable for simpler retrieval needs.</h3>
                  </div>
                </div>
              )}

              <div className="text-sm text-gray-500 mt-2">To change the index method & embedding model, please go to the
                <Link href={`/knowledge/${id}/content/settings`} className="text-primary cursor-pointer"> Knowledge settings.</Link>
              </div>
            </div>
            {/* Retrieval Setting */}
            <div className="pointer-events-none select-none opacity-60">
              <h2 className="font-semibold text-lg mb-2">Retrieval Setting</h2>
              <div className="flex-1 pointer-events-none select-none opacity-60">
                {chooseMethod === INDEX_METHOD.POSTGRESQL ? (
                  <HighQuality
                    id={data?.id}
                    retrieval_mode={data?.settings.retrieval_mode}
                    engine={data?.engine}
                  />
                ) : (
                  <Economical
                    id={data?.id}
                    retrieval_mode={data?.settings.retrieval_mode}
                    engine={data?.engine}
                  />
                )}
              </div>
            </div>
            <div className="flex justify-start gap-3 mt-auto mb-2">
              <Button className="!px-5" onClick={handleSaveProcess} loading={isSaveDocumentById} disabled={isPreviewDisabled}>Save</Button>
              <Button variant="outline" className="!px-5" onClick={() => window.history.back()}>Cancel</Button>
            </div>
          </div>
          {/* Right: Preview */}
          <div className="flex-1 flex flex-col overflow-auto border rounded-xl py-2">
            <div className="border-b-1 pb-3">
              <div className="font-semibold pl-3 text-primary text-sm">PREVIEW</div>
              <div className="flex items-center gap-4 px-3 justify-between">
                <span className="flex items-center gap-2 min-w-0 flex-1">
                  {getFileIcon(getMimeTypeFromExtension(ext))}
                  <span className="break-words max-w-full text-sm">
                    {data?.document_name}
                  </span>
                </span>
                <div className="flex-shrink-0 flex items-center gap-1 ml-5 text-xs text-gray-500 border rounded-lg px-1.5 py-0.5">
                  {loadingChunk ? <Skeleton className="h-2 w-[20px]" /> : <span>{totalChuck}</span>} ESTIMATED CHUNKS
                </div>
              </div>
            </div>
            <div
              className="flex flex-col gap-4 overflow-y-auto py-2"
              style={{ maxHeight: "calc(100% - 30px)" }}
            >
              {loadingChunk ? (
                <div className="flex flex-col justify-center items-center h-[calc(100vh-200px)]">
                  <LoadingContent />
                </div>
              ) : dataChunk.length === 0 ? (
                <div className="flex flex-col items-center justify-center text-gray-500 gap-3 h-[calc(100vh-200px)] px-5">
                  <SearchSlash size={30} />
                  Click the &apos;Preview Chunk&apos; button to the left to load the preview
                </div>
              ) : (
                dataChunk.map((chunk, index) => (
                  <div key={index} className="px-4">
                    <div className="text-xs text-gray-400 mb-2">
                      #Chunk{index + 1} · {cleanedText(chunk.content).length} characters
                    </div>
                    <div className="text-sm text-gray-800">{chunk.content}</div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>

  );
}
