"use client";
import React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Cog, SearchSlash } from "lucide-react";
import { DEFAULT_MAX_CHUNK, DEFAULT_OVERLAP } from "@/constants";
import { usePreviewChunk } from "./hooks/use-knowledge-type";
import { ChunkingSetting } from "@/types/knowledge";
import z from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useParams } from "next/navigation";
import { usePreviewChunkId } from "./[id]/content/hooks/use-kb-document";


const chunkingModes = [
  {
    value: "Sentence",
    label: "sentence",
    description: "Splits text into individual sentences, suitable when fine-grained granularity is required.",
  },
  {
    value: "Semantic",
    label: "semantic",
    description: "Splits text into meaningful units based on embeddings or semantic similarity, ensuring each chunk carries coherent meaning.",
  },
  {
    value: "Paragraph",
    label: "paragraph",
    description: "Splits text by paragraph boundaries, preserving natural sections of writing.",
  },
  {
    value: "Recursive character",
    label: "recursive_character",
    description: "Splits text by recursively breaking down large chunks into smaller ones (e.g., paragraphs → sentences → characters) until the target chunk size is reached.",
  }
];
const createSetting = () =>
  z.object({
    length: z.coerce
      .number({
        required_error: "Chunk length is required",
        invalid_type_error: "Chunk length must be a number",
      })
      .min(100, "Maximum chunk length must be between 100 and 1000")
      .max(1000, "Maximum chunk length must be between 100 and 1000"),

    overlap: z.coerce
      .number({
        required_error: "Chunk overlap is required",
        invalid_type_error: "Chunk overlap must be a number",
      })
      .min(0, "Maximum chunk overlap must be between 0 and 1000")
      .max(1000, "Maximum chunk overlap must be between 0 and 1000"),
  });
type SettingForm = {
  length: number
  overlap: number
};
export default function ChunkSetting({
  setMaxChunk,
  setChunkOverlap,
  setDataChunk,
  setTotalChuck,
  setChunkMode,
  chunkLength,
  chunkOverlap,
  chunkMode,
  file,
  isLoading,
  setLoadingChunk,
  setIsPreviewDisabled
}: ChunkingSetting) {
  const { id, documentId } = useParams()
  const { previewChunkMutate, isLoadingChunk, cancelMutation } = usePreviewChunk();
  const { previewChunkIdMutate, isLoadingChunkId, cancelMutationId } = usePreviewChunkId();
  const {
    setValue,
    formState: { errors },
  } = useForm<SettingForm>({
    resolver: zodResolver(createSetting()),
    mode: "onChange",
    shouldUnregister: false,
    defaultValues: { length: Number(chunkLength), overlap: Number(chunkOverlap) },
  });
  const isPreviewDisabled = isLoadingChunk || isLoadingChunkId || isLoading || !!errors.length || !!errors.overlap;
  React.useEffect(() => {
    setIsPreviewDisabled?.(isPreviewDisabled);
  }, [isPreviewDisabled, setIsPreviewDisabled]);
  const handleReset = () => {
    setMaxChunk(`${DEFAULT_MAX_CHUNK}`)
    setChunkOverlap(`${DEFAULT_OVERLAP}`)
  }
  const handleChunkLength = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    const num = value === "" ? undefined : Number(value);
    setMaxChunk(value)
    setValue("length", num as number, {
      shouldValidate: true,
      shouldDirty: true,
    });
  };
  const handleChunkOverlap = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    const num = value === "" ? undefined : Number(value);
    setChunkOverlap(value)
    setValue("overlap", num as number, {
      shouldValidate: true,
      shouldDirty: true,
    });
  };
  const handleChange = (val: string) => {
    setChunkMode(val);
  };

  const selectedDesc =
    chunkingModes.find((m) => m.label === chunkMode)?.description ?? "";
  const handlePreviewChunk = async () => {
    setLoadingChunk(true);

    try {
      let res;
      if (id && documentId) {
        res = await previewChunkIdMutate({
          id: String(id),
          doc_id: String(documentId),
          chunk_length: Number(chunkLength),
          chunk_overlap: Number(chunkOverlap),
          chunking_mode: chunkMode,
        });
      } else {
        if (!file) return;
        res = await previewChunkMutate({
          file,
          chunk_length: Number(chunkLength),
          chunk_overlap: Number(chunkOverlap),
          chunking_mode: chunkMode,
        });
      }

      if (res?.data) {
        setDataChunk(res.data.chunks ?? []);
        setTotalChuck(res.data.total_chunks ?? 0);
      }
    } catch (error) {
      console.error("Error previewing chunks:", error);
    } finally {
      setLoadingChunk(false);
      if (id && documentId) {
        cancelMutationId();
      } else {
        cancelMutation();
      }
    }
  };
  return (
    <div className="border-primary border rounded-xl">
      <div className="mb-3">
        <label className="flex items-start gap-3 bg-[#fbf9fa] dark:bg-[#222] rounded-t-xl min-h-18">
          <div className="p-1.5 flex justify-center items-center bg-[#ebe6e7] dark:bg-[#333] rounded-sm ml-3 mt-3"><Cog size={16} className="text-primary" /></div>
          <div className="flex flex-col pr-3 w-full mt-3">
            <Select value={chunkMode} onValueChange={handleChange}>
              <SelectTrigger className="
                w-full !h-[20px] p-0
                text-sm font-medium
                bg-[#fbf9fa] dark:bg-[#222]
                border-none shadow-none
                hover:!bg-transparent
                cursor-pointer
                focus:outline-none focus:ring-0 focus-visible:outline-none focus-visible:ring-0
              ">
                <SelectValue placeholder="Select chunking mode" />
              </SelectTrigger>
              <SelectContent>
                {chunkingModes.map((mode) => (
                  <SelectItem key={mode.label} value={mode.label}>
                    {mode.value}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <span className="text-xs text-gray-500">
              {selectedDesc}
            </span>
          </div>
        </label>
      </div>
      <div className="grid grid-cols-2 mb-4 px-3 gap-4">
        <div>
          <label
            className="block text-xs font-medium mb-1"
            htmlFor="max-chunk-length"
          >
            Maximum chunk length
          </label>
          <Input
            id="max-chunk-length"
            type="number"
            className={`border rounded px-2 py-1 max-w-50 ${errors.length ? "border-red-500" : ""}`}
            value={chunkLength}
            onChange={handleChunkLength}
            placeholder="100-1000"
            min={100}
            max={1000}
            title="Maximum chunk length"
          />
          {errors.length && (
            <p className="text-red-500 text-sm mt-1">{errors.length.message}</p>
          )}
        </div>
        <div>
          <label
            className="block text-xs font-medium mb-1"
            htmlFor="chunk-overlap"
          >
            Chunk overlap
          </label>
          <Input
            id="chunk-overlap"
            type="number"
            className="border rounded px-2 py-1 max-w-50"
            value={chunkOverlap}
            onChange={handleChunkOverlap}
            placeholder="0-1000"
            min={0}
            max={1000}
            title="Chunk overlap"

          />
          {errors.overlap && (
            <p className="text-red-500 text-sm mt-1">{errors.overlap.message}</p>
          )}
        </div>
      </div>
      <div className="flex gap-2 px-3 pb-3">
        <Button className="flex items-center gap-2 text-sm !px-5"
          disabled={isPreviewDisabled}
          loading={isLoadingChunk || isLoadingChunkId}
          onClick={handlePreviewChunk}>
          <SearchSlash size={16} /> Preview Chunk
        </Button>
        <Button variant="outline" className="!px-5 text-sm" onClick={handleReset}>Reset</Button>
      </div>
    </div>
  )
}