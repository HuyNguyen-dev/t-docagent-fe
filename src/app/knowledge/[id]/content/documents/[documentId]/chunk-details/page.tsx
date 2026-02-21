"use client";

import { useCallback, useEffect, useState } from "react";
import { Cog, Settings2, Ellipsis, Plus, PanelLeft, ArrowLeft, ArrowRight, Search, Grip, ChevronLeft, ChevronRight, Edit, Trash, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { getFileExtension, getFileIcon, getMimeTypeFromExtension } from "@/utils/helper-file";
import { useParams, useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import { useChunkDocumentList, useDeleteChunks } from "../../../hooks/use-kb-document";
import { useKbDocumentDetail } from "@/app/knowledge/hooks/use-knowledge-type";
import { Skeleton } from "@/components/ui/skeleton";
import { formatFullDate } from "@/utils/format-date";
import { capitalizeWords, cleanedText, formatNumber } from "@/utils/format-text";
import LoadingContent from "@/components/custom/loading-content";
import { PAGE_SIZE_OPTIONS } from "@/constants";
import ChunkManager from "./add-chunk";
import DialogConfirm from "@/components/custom/dialog-confirm";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

export default function DocumentPage() {
  const router = useRouter();
  const { id, documentId } = useParams();
  const [isOpen, setIsOpen] = useState<boolean>(true);
  const [openChunk, setOpenChunk] = useState<boolean>(false);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [idChunk, setIdChunk] = useState<string>("")
  const [content, setContent] = useState<string>("");
  const { data: dataDetail, isLoading: isLoadingDetail } = useKbDocumentDetail(String(id), String(documentId));
  const { deleteChunksMutate, isDeleteChunks } = useDeleteChunks();
  const {
    data,
    isLoading,
    setSearchParams,
    searchParams,
    pagination,
    setPagination
  } = useChunkDocumentList(String(id), String(documentId))

  // Checklist state
  const [checkedChunks, setCheckedChunks] = useState<Record<string, boolean>>({});
  const [isShowDialogDelete, setIsShowDialogDelete] = useState<boolean>(false);
  const checkedIds = useCallback(() => {
    return Object.keys(checkedChunks).filter(id => checkedChunks[id]);
  }, [checkedChunks]);
  useEffect(() => {
    if (data?.items) {
      setCheckedChunks(
        Object.fromEntries(data.items.map(item => [item.chunk_id, false]))
      );
    }
  }, [data?.items]);
  useEffect(() => {
    if (data?.metadata?.total_pages) {
      setTotalPages(data.metadata.total_pages);
    }
  }, [data?.metadata?.total_pages]);
  const handleDeleteChunk = async () => {
    try {
      await deleteChunksMutate({
        kb_id: String(id),
        doc_id: String(documentId),
        chunk_ids: idChunk ? Array(idChunk) : checkedIds()
      })
      setIdChunk("");
      setIsShowDialogDelete(false);
    } catch (error) {
      console.error("Delete failed:", error);
    }
  }
  const handleCheckChunk = (id: string, checked: boolean) => {
    setCheckedChunks(chks => ({ ...chks, [id]: checked }));
  };
  const handleCheckAll = (checked: boolean) => {
    if (!data?.items) return;
    const newState = Object.fromEntries(
      data.items.map(item => [item.chunk_id, checked])
    );
    setCheckedChunks(newState);
  };
  return (
    <div className="bg-background h-[calc(100vh-121px)]">
      {/* Spacer to align with header */}
      <div className="min-h-15 w-full border-b border-gray-200 dark:border-gray-800 flex items-center">
        <div className="flex items-center justify-between mb-2 w-full">
          <div className="flex items-center gap-2">
            <div className="cursor-pointer hover:bg-gray-200 dark:hover:bg-gray-700 p-1 rounded mr-2" onClick={() => window.history.back()}>
              <ArrowLeft size={20} />
            </div>
            <span className="flex-shrink-0">{getFileIcon(getMimeTypeFromExtension(getFileExtension(dataDetail?.document_name)))}</span>
            <div className="flex flex-col">
              <span className="text-lg font-semibold">{isLoadingDetail ? <Skeleton className="h-4 w-[200px]" /> : dataDetail?.document_name}</span>
              <span className="flex items-center text-xs font-medium text-gray-500 gap-1">
                <Cog size={16} /> 
                {isLoadingDetail ?
                        <Skeleton className="h-4 w-[100px] bg-gray-200" />
                        : capitalizeWords(dataDetail?.chunking_mode || '')}
              </span>
            </div>
          </div>
          <div className="flex gap-2 ml-5">
            <Button variant="outline" className="flex items-center gap-2 rounded-sm" onClick={() => { setOpenChunk(true); setIdChunk("") }}><Plus size={18} /> Add Chunk</Button>
            <div className="border-r mx-2"></div>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="outline" size="icon" className="rounded-sm cursor-pointer"
                  onClick={() => { router.push(`/knowledge/${id}/content/documents/${documentId}/chunk-setting`) }}>
                  <Settings2 size={18} />
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>Chunk setting</p>
              </TooltipContent>
            </Tooltip>

            <Button variant="outline" size="icon" className="rounded-sm">
              <Ellipsis size={18} />
            </Button>
            <Button variant="outline" size="icon" className="rounded-sm" onClick={() => setIsOpen(!isOpen)}>
              <PanelLeft size={18} />
            </Button>
          </div>
        </div>
      </div>
      {/* Left Content */}
      <div className="flex">
        <div className="flex-1 py-5 pr-5">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div className="mb-2 flex items-center gap-5">
              <Checkbox
                checked={
                  Object.values(checkedChunks).length > 0 && Object.values(checkedChunks).every(Boolean)
                    ? true
                    : Object.values(checkedChunks).some(Boolean) && !(Object.values(checkedChunks).length > 0 && Object.values(checkedChunks).every(Boolean))
                      ? "indeterminate"
                      : false
                }
                onCheckedChange={(checked) => handleCheckAll(checked === true)}
                id="check-all-chunks"
              />
              <label htmlFor="check-all-chunks" className="font-semibold text-sm cursor-pointer flex items-center gap-1">{isLoading ? <Skeleton className="h-2 w-[20px] bg-gray-200" /> : data?.items.length} CHUNKS</label>
            </div>
            <div className="flex items-center gap-2">
              {checkedIds().length > 0 && (
                <Button
                  variant="outline"
                  disabled={isDeleteChunks}
                  onClick={() => { setIdChunk(""); setIsShowDialogDelete(true) }}
                  className="flex items-center gap-2">
                  <Trash2 className="h-4 w-4" />
                  Delete
                </Button>
              )}
              <div className="relative mr-5">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 size-4" />
                <Input
                  placeholder="Search..."
                  value={searchParams}
                  onChange={(e) => setSearchParams(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
          </div>
          <div className="space-y-2 h-[calc(100vh-307px)] overflow-auto">
            {isLoading ?
              <div className="h-full flex items-center">
                <LoadingContent />
              </div> : (
                <div className="w-full h-full">
                  {(data && data.items.length > 0) ? data.items.map((item) => (
                    <div
                      key={item.chunk_id}
                      className="relative py-3 "
                    >
                      <div className="p-0 flex items-start justify-between">
                        {/* Left content */}
                        <div className="flex-1">
                          <div className="flex items-start gap-2">
                            <Checkbox
                              checked={checkedChunks[item.chunk_id]}
                              onCheckedChange={checked =>
                                handleCheckChunk(item.chunk_id, checked as boolean)
                              }
                              onClick={(e) => e.stopPropagation()}
                              id={`chunk-checkbox-${item.chunk_id}`}
                              className="mt-3"
                            />
                            <div className="group hover:bg-[#eaecf0] hover:dark:bg-[#202224] cursor-pointer p-2 rounded flex-1">
                              <div className="flex items-center gap-1">
                                <label
                                  htmlFor={`chunk-checkbox-${item.chunk_id}`}
                                  className="text-muted-foreground font-medium cursor-pointer flex items-center gap-1"
                                >
                                  <Grip size={16} /> Chunk-{item.index}
                                </label>
                                <span className="text-xs text-muted-foreground">
                                  • {cleanedText(item.content).length} characters
                                </span>
                              </div>

                              <p
                                className="text-sm mt-1 pr-2 overflow-hidden text-ellipsis"
                                style={{
                                  display: "-webkit-box",
                                  WebkitLineClamp: 2,
                                  WebkitBoxOrient: "vertical",
                                }}
                                onClick={() => {
                                  setOpenChunk(true);
                                  setIdChunk(item.chunk_id);
                                  setContent(item.content);
                                }}
                              >
                                {item.content}
                              </p>
                              <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity absolute right-2 top-5">
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setOpenChunk(true);
                                    setIdChunk(item.chunk_id);
                                    setContent(item.content);
                                  }}
                                  className="p-1 hover:text-primary cursor-pointer"
                                >
                                  <Edit size={16} />
                                </button>
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setIdChunk(item.chunk_id);
                                    setIsShowDialogDelete(true);
                                  }}
                                  className="p-1 hover:text-red-500 cursor-pointer"
                                >
                                  <Trash size={16} />
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )) : (
                    <div className="h-full flex justify-center items-center">No results found.</div>
                  )}
                </div>
              )}
          </div>
          <div className="flex items-center justify-between pt-4 px-2 border-t">
            {/* Prev/Next */}
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="icon"
                disabled={(pagination.pageIndex + 1) <= 1}
                onClick={() =>
                  setPagination({
                    pageIndex: pagination.pageIndex - 1,
                    pageSize: pagination.pageSize,
                  })
                }
                className="rounded-sm"
              >
                <ChevronLeft size={16} />
              </Button>
              <span className="text-sm font-medium"> {pagination.pageIndex + 1} / {totalPages} </span>
              <Button
                variant="outline"
                size="icon"
                disabled={pagination.pageIndex >= (data?.metadata?.total_pages ?? 1)}
                onClick={() =>
                  setPagination({
                    pageIndex: pagination.pageIndex + 1,
                    pageSize: pagination.pageSize,
                  })
                }
                className="rounded-sm"
              >
                <ChevronRight size={16} />
              </Button>
            </div>

            {/* Current page */}
            <div className="text-sm font-medium px-3.5 py-2 rounded bg-primary text-white">{pagination.pageIndex + 1}</div>

            {/* Page size */}
            <div className="flex items-center gap-2">
              {PAGE_SIZE_OPTIONS.map(size => (
                <Button
                  key={size}
                  variant={pagination.pageSize === size ? "default" : "outline"}
                  size="sm"
                  onClick={() =>
                    setPagination({
                      pageIndex: 0,
                      pageSize: size,
                    })
                  }
                  className="rounded-sm h-[37px]"
                >
                  {size}
                </Button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Panel */}
        <div
          className={`relative transition-all duration-300 ease-in-out ${isOpen ? "max-w-100" : "w-0"}`}
        >
          {/* Panel Content */}
          {isOpen && (
            <div className="py-4 h-full">
              {/* Metadata Section */}
              <div className="p-4 shadow-none border border-gray-50 dark:border-[#000] rounded-xl bg-[#f2f4f7] dark:bg-[#000]">
                <div className="flex items-center justify-between">
                  <h2 className="font-semibold text-sm">Metadata</h2>
                </div>
                <div className="pt-1">
                  <div className="text-sm mb-2 text-gray-500">Metadata serves as a critical filter that enhances the accuracy and relevance of information retrieval. You can modify and add metadata for this document here.</div>
                  <Button className="px-5 text-sm flex items-center gap-1">Start Labeling <ArrowRight size={16} /></Button>
                </div>
              </div>
              {/* Document Information Section */}
              <div className="bg-transparent shadow-none border-none mt-5">
                <div className="flex items-center justify-between">
                  <h2 className="font-semibold text-[16px]">DOCUMENT INFORMATION</h2>
                </div>
                <div className="mt-4 space-y-2 text-sm">
                  <div className="grid grid-cols-2">
                    <span className="text-gray-500">Original filename</span>
                    <span className="font-normal break-words">{isLoadingDetail ? <Skeleton className="h-4 w-[100px] bg-gray-200" /> : dataDetail?.document_name}</span>
                  </div>
                  <div className="grid grid-cols-2">
                    <span className="text-gray-500">Upload date</span>
                    <span className="font-normal">
                      {isLoadingDetail ? <Skeleton className="h-4 w-[100px]" /> : (dataDetail?.created_at ? formatFullDate(dataDetail.created_at) : '')}
                    </span>
                  </div>
                  <div className="grid grid-cols-2">
                    <span className="text-gray-500">Source</span>
                    <span className="flex items-center gap-1 font-normal">
                      Upload File
                    </span>
                  </div>
                </div>
              </div>
              {/* Technical Parameters Section */}
              <div className="bg-transparent shadow-none border-none mt-5">
                <div className="flex items-center justify-between">
                  <h2 className="font-semibold text-[16px]">TECHNICAL PARAMETERS</h2>
                </div>
                <div className="mt-4 space-y-2 text-sm">
                  <div className="grid grid-cols-2">
                    <span className="text-gray-500">Chunks specification</span>
                    <span className="font-normal">
                      {isLoadingDetail ?
                        <Skeleton className="h-4 w-[100px] bg-gray-200" />
                        : capitalizeWords(dataDetail?.chunking_mode || '')}
                    </span>
                  </div>
                  <div className="grid grid-cols-2">
                    <span className="text-gray-500">Chunks length</span>
                    <span className="font-normal">{isLoadingDetail ? <Skeleton className="h-4 w-[100px] bg-gray-200" /> : formatNumber(dataDetail?.chunking_length || 0)}</span>
                  </div>
                  <div className="grid grid-cols-2">
                    <span className="text-gray-500">Chunks Overlap</span>
                    <span className="font-normal">
                      {isLoadingDetail ? <Skeleton className="h-4 w-[100px] bg-gray-200" /> : formatNumber(dataDetail?.chunking_overlap || 0)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
      {openChunk && (
        <ChunkManager
          setOpenChunk={setOpenChunk}
          openChunk={openChunk}
          setContent={setContent}
          content={content}
          idChunk={idChunk}
        />
      )}
      <DialogConfirm
        type="delete"
        open={isShowDialogDelete}
        onOpenChange={(open) => setIsShowDialogDelete(open)}
        isLoading={isDeleteChunks}
        title={idChunk ? "Delete this Chunk" : "Are you sure Delete?"}
        confirmText="I'm sure"
        cancelText="Cancel"
        onCancel={() => setIsShowDialogDelete(false)}
        onConfirm={handleDeleteChunk}
      />
    </div>
  );
}
