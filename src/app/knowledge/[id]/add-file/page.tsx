"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ChevronLeft, CircleAlert } from "lucide-react";
import DocumentProcessing from "@/app/knowledge/create-knowledge/document-processing";
import DataSource from "@/app/knowledge/create-knowledge/data-source";
import { steps } from "@/constants";
import { UploadedFile } from "@/types/knowledge";
import { useParams, useRouter } from "next/navigation";
import { useAddFileKnowledge } from "../../hooks/use-knowledge-type";
import { StepIndicator } from "../../create-knowledge/step-indicator";

const isConnect = false;

export default function ContentPage() {
  const param = useParams();
  const router = useRouter();
  const { id } = param
  const [currentStep, setCurrentStep] = useState(0);
  const { addFileMutate, isPending, cancelMutation } = useAddFileKnowledge()
  const [files, setFiles] = useState<UploadedFile | null>(null);
  const handleNext = async (newKbInput: string) => {
    if (currentStep === 1) {
      try {
        const res = await addFileMutate({
          kb_id: String(id),
          parser_type: "file",
          config: newKbInput,
          file: files?.file as File,
        });
        if (res.data) {
          router.push(`/knowledge/${id}?doc_id=${res.data}&add-file`);
          setTimeout(() => {
            setFiles(null);
          }, 0);
        }
      } catch (e) {
        console.error("add file error", e);
      } finally {
        cancelMutation();
      }
    } else {
      setCurrentStep((prev) => Math.min(prev + 1, steps.length - 1));
    }
  };
  const handlePrev = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 0));
  };

  return (
    <div className="p-5 flex flex-row gap-4 h-full">
      <div>
        <Button
          onClick={() => window.history.back()}
          variant={"ghost"}
          className="border-2 h-[40px] w-[40px] rounded-[50%]">
          <ChevronLeft size={40} />
        </Button>
      </div>
      <div className="rounded-2xl overflow-x-auto overflow-y-hidden flex-1 bg-white dark:bg-card border-2 p-4">
        <div className="flex justify-between items-center">
          {isConnect && (
            <div className="flex items-center gap-x-1.5 bg-red-50 text-gray-800 dark:text-gray-300 font-semibold text-sm px-3 py-1 rounded-full">
              <CircleAlert />
              <span className="text-sm font-semibold">No agents connected</span>
            </div>
          )}
        </div>
        <div className="flex items-center mt-2 mb-6">
          <StepIndicator steps={steps} currentStep={currentStep} />
        </div>
        <div className="h-[92%] flex flex-col justify-between">
          <div className="min-h-[200px] flex flex-col justify-between">
            {currentStep === 0 && (
              <DataSource handleNext={handleNext} files={files} setFiles={setFiles} />
            )}
            {currentStep === 1 && (
              <DocumentProcessing idKb={String(id)} handleNext={handleNext} isLoading={isPending} handlePrev={handlePrev} file={files?.file} />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
