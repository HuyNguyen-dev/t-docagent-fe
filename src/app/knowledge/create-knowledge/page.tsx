"use client";
import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { ChevronLeft, CircleAlert } from "lucide-react";
import { useRouter } from "next/navigation";
import DataSource from "./data-source";
import DocumentProcessing from "./document-processing";
import { steps } from "@/constants";
import { UploadedFile } from "@/types/knowledge";
import { useCreateKnowledge } from "../hooks/use-knowledge-type";
import { StepIndicator } from "./step-indicator";

const isConnect = false;
export default function ContentPage() {
  const router = useRouter();
  const [knowledgeName, setKnowledgeName] = useState<string>("");
  const [description, setDescription] = useState<string>("");
  const [files, setFiles] = useState<UploadedFile | null>(null);
  const [currentStep, setCurrentStep] = useState<number>(0);
  const { createKbMutate, isPending, cancelMutation } = useCreateKnowledge();

  const backDocument = () => {
    router.push("/knowledge");
  };

  const handleNext = async (newKbInput: string) => {
    if (currentStep === 1) {
      try {
        const res = await createKbMutate({
          kb_input: newKbInput,
          file: files?.file as File,
        });

        if (res?.data?.id) {
          router.push(`/knowledge/${res.data.id}?doc_id=${res.data.document_id}`);
          setKnowledgeName("");
          setDescription("")
          setFiles(null);
        }
      } catch (e) {
        console.error("createKbMutate error", e);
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
          onClick={backDocument}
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
              <DataSource
                handleNext={handleNext}
                setKnowledgeName={setKnowledgeName}
                setFiles={setFiles}
                setKbDescription={setDescription}
                kbDescription={description}
                files={files}
                knowledgeName={knowledgeName} />
            )}
            {currentStep === 1 && (
              <DocumentProcessing
                handleNext={handleNext}
                handlePrev={handlePrev}
                file={files?.file}
                isLoading={isPending}
                kbDescription={description}
                knowledgeName={knowledgeName}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
