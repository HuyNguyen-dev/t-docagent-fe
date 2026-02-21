"use client";
import { steps } from "@/constants";
import ExecuteFinish from "../create-knowledge/execute-finish";
import { useParams, useSearchParams } from "next/navigation";
import { StepIndicator } from "../create-knowledge/step-indicator";


export default function ExecuteFinishPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const id = params.id as string;
  const docId = searchParams.get("doc_id"); 
  return (
    <div className="p-5 flex flex-col gap-6 h-full">
      <StepIndicator steps={steps} currentStep={2} />
      <ExecuteFinish id={id} docId={docId || ""} />
    </div>
  );
}