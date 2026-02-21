"use client"

import { useEffect, useState } from "react"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"
import { RadioGroup } from "@/components/ui/radio-group"
import { CircleStop } from "lucide-react"
import { cn } from "@/lib/utils"
import HighQuality from "@/app/knowledge/hight-quality"
import Economical from "@/app/knowledge/economical"
import { INDEX_METHOD } from "@/constants"
import { useParams } from "next/navigation"
import { useGetKbDetail } from "@/app/knowledge/hooks/use-knowledge-type"
import LoadingContent from "@/components/custom/loading-content"
import { useUpdateKbSetting } from "../hooks/use-kb-document"
import { KbSettingRequest, RetrievalMode } from "@/types/knowledge"
import z from "zod"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"

const updateKbSchema = z.object({
  description: z
    .string()
    .min(1, "Knowledge description is required")
    .max(500, "Knowledge description cannot exceed 500 characters"),
});
type UpdateKbForm = {
  description: string;
};
export default function KnowledgeSettings() {
  const { id } = useParams();
  const { data: dataSettings, isLoading } = useGetKbDetail(String(id));
  const { saveSettingByIdMutate, isSaveSettingById } = useUpdateKbSetting()
  const [chooseMethod, setChooseMethod] = useState<string>('postgresql');
  const [retrieval, setRetrieval] = useState<RetrievalMode>();
  const {
    register,
    reset,
    watch,
    formState: { errors },
  } = useForm<UpdateKbForm>({
    resolver: zodResolver(updateKbSchema),
    mode: "onChange",
    defaultValues: { description: "" },
  });
  const descriptionKb = watch("description");
  const handleSave = async () => {
    const response: KbSettingRequest = {
      description: descriptionKb,
      engine: chooseMethod,
      config: {
        retrieval_mode: retrieval!
      },
      is_active: true
    }
    try {
      if (id) {
        await saveSettingByIdMutate({ id: String(id), request: response })
      }
    } catch (error) {
      console.error('error', error);
    }
  }
  useEffect(() => {
    if (dataSettings) {
      setChooseMethod(dataSettings.engine)
      reset({ description: dataSettings.description });
    }
  }, [dataSettings, reset])
  return (
    <div>
      {isLoading ? (
        <div className="col-span-full flex justify-center items-center h-[calc(100vh-125px)]">
          <LoadingContent />
        </div>
      ) : (
        <div className="max-w-5xl space-y-6">
          {/* Title */}
          <h2 className="text-xl font-semibold mb-1">Knowledge settings</h2>
          <p className="text-sm text-muted-foreground">
            Here you can modify the properties and retrieval settings of this
            Knowledge.
          </p>

          {/* Knowledge Name */}
          <div className="flex items-start w-full">
            <span className="text-sm w-[220px]">Knowledge Name</span>
            <Input className="flex-1 pointer-events-none select-none opacity-60" defaultValue={dataSettings?.name} readOnly />
          </div>

          {/* Knowledge Description */}
          <div className="flex items-start w-full">
            <div className="text-sm w-[220px]">Knowledge Description</div>
            <div className="flex-1 flex-col">
              <Textarea
                placeholder="Input Knowledge Description"
                className={`flex-1 pr-3 py-3 ${errors.description ? "border-red-500" : ""}`}
                {...register("description")}
              />
              {errors.description && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.description?.message}
                </p>
              )}
            </div>
          </div>
          <div className="border-b-1"></div>
          {/* Index Method */}
          <div className="flex items-start w-full border-b-1 pb-5">
            <span className="text-sm w-[220px]">Index Method</span>
            <div className="flex-1">
              <RadioGroup
                value={chooseMethod}
                onValueChange={(value) => setChooseMethod(value)}
                className="flex items-top justify-between w-full gap-5"
              >
                <div
                  onClick={() => setChooseMethod(INDEX_METHOD.POSTGRESQL)}
                  className={cn(
                    "w-full border rounded-xl flex items-start p-3 bg-white transition min-h-28 ml-0.5 cursor-pointer",
                    chooseMethod === INDEX_METHOD.POSTGRESQL
                      ? "border-primary"
                      : "border-gray-300",
                    dataSettings?.engine === INDEX_METHOD.CHROMA && "pointer-events-none select-none opacity-60"
                  )}
                >
                  <div className="p-1.5 flex justify-center items-center rounded-sm bg-[#ebe6e7] dark:bg-[#333]">
                    <CircleStop size={16} />
                  </div>
                  <div className="ml-3">
                    <span className="font-medium text-sm pr-2">PGVector</span>
                    <span className="px-1 text-xs text-primary border border-primary rounded">RECOMMEND</span>
                    <h3 className="text-xs text-gray-500">A vector-based indexing method designed for advanced semantic search and improved relevance in large-scale document retrieval.</h3>
                  </div>
                </div>
                <div
                  onClick={() => setChooseMethod(INDEX_METHOD.CHROMA)}
                  className={cn(
                    "w-full border rounded-xl flex items-start bg-white p-3 transition min-h-28 cursor-pointer",
                    chooseMethod === INDEX_METHOD.CHROMA
                      ? "border-primary"
                      : "border-gray-300",
                    dataSettings?.engine === INDEX_METHOD.POSTGRESQL && "pointer-events-none select-none opacity-60"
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
              </RadioGroup>
            </div>
          </div>

          {/* Retrieval Settings */}
          <div className="flex items-start w-full border-b-1 pb-5">
            <div className="w-[220px]">
              <div className="text-sm">Retrieval Setting</div>
              <div className="text-xs text-muted-foreground"><span className="text-primary cursor-pointer">Learn more </span>about retrieval method</div>
            </div>
            <div className="flex-1">
              {chooseMethod === INDEX_METHOD.POSTGRESQL ? (
                <HighQuality
                  setRetrieval={setRetrieval}
                  id={dataSettings?.id}
                  retrieval_mode={dataSettings?.config.retrieval_mode}
                  engine={dataSettings?.engine}
                />
              ) : (
                <Economical
                  setRetrieval={setRetrieval}
                  id={dataSettings?.id}
                  retrieval_mode={dataSettings?.config.retrieval_mode}
                  engine={dataSettings?.engine}
                />
              )}
            </div>
          </div>

          {/* Save button */}
          <div className="pt-2 ml-[220px]">
            <Button className="px-7"
              onClick={handleSave}
              disabled={isSaveSettingById || !!errors.description}
              loading={isSaveSettingById}>Save</Button>
          </div>
        </div>
      )}
    </div>

  )
}
