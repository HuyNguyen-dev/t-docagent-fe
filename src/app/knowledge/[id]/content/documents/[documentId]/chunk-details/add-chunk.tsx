import { Button } from "@/components/ui/button";
import { ChunkManagement } from "@/types/knowledge";
import { Grip, X } from "lucide-react";
import { useCallback, useEffect, useMemo } from "react";
import { useAddDocumentChunk, useUpdateDocumentChunk } from "../../../hooks/use-kb-document";
import { useParams } from "next/navigation";
import { cleanedText } from "@/utils/format-text";

export default function ChunkManager(
  {
    setOpenChunk,
    openChunk,
    content,
    setContent,
    idChunk
  }: ChunkManagement) {
  const { id, documentId } = useParams();
  const { saveChunkMutate, isSaveChunk } = useAddDocumentChunk();
  const { updateChunkMutate, isUpdateChunk } = useUpdateDocumentChunk()
  const isSaving = useMemo(() => isSaveChunk || isUpdateChunk, [isSaveChunk, isUpdateChunk]);

  const CloseChunk = useCallback(() => {
    setOpenChunk(false);
    setContent("");
  }, [setOpenChunk, setContent]);

  const handleSaveChunk = useCallback(async () => {
    try {
      if (idChunk) {
        await updateChunkMutate({
          kb_id: String(id),
          doc_id: String(documentId),
          chunk_id: String(idChunk),
          content
        });
      } else {
        await saveChunkMutate({
          kb_id: String(id),
          doc_id: String(documentId),
          content
        });
      }
    } catch (error) {
      console.error(error);
    } finally {
      CloseChunk();
    }
  }, [idChunk, id, documentId, content, updateChunkMutate, saveChunkMutate, CloseChunk]);
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        CloseChunk();
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        handleSaveChunk();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [CloseChunk, handleSaveChunk]);
  return (
    <div
      className={`fixed top-[80px] right-[10px] bottom-[20px] min-w-[450px] rounded-xl bg-white dark:bg-black shadow-xl border border-gray-300 z-50 transform transition-transform duration-300 ${openChunk ? "translate-x-0" : "translate-x-full"
        }`}
    >
      {/* Header */}
      <div className="flex justify-between items-center px-4 pt-4 border-gray-700">
        <h2 className="text-lg font-semibold">{idChunk ? 'Edit Chunk' : 'Add Chunk'}</h2>
        <button
          onClick={CloseChunk}
          className="cursor-pointer hover:text-gray-500"
        >
          <X size={16} />
        </button>
      </div>
      <div className="flex items-center gap-1 px-4">
        <label className="text-sm text-muted-foreground font-medium cursor-pointer flex items-center gap-1"><Grip size={16} /> New Chunk</label>
        <span className="text-xs text-muted-foreground">• {cleanedText(content).length} characters</span>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto p-4 pr-2.5 space-y-4 h-[calc(100%-133px)]">
        <textarea
          value={cleanedText(content)}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Add content here..."
          maxLength={1000}
          className="w-full min-h-11/12 p-2"
        />
      </div>

      {/* Footer */}
      <div className="p-4 border-t border-gray-300 flex justify-end gap-3">
        <Button
          variant="outline"
          onClick={CloseChunk}
        >
          Cancel (ESC)
        </Button>
        <Button
          onClick={handleSaveChunk}
          disabled={isSaving}
          loading={isSaving}
        >
          Save (Ctrl+S)
        </Button>
      </div>
    </div>
  )
}