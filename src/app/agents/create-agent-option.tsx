/* eslint-disable react-hooks/exhaustive-deps */
"use client";

import React, { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import FormAgent from "./form-agent/form-agent";
import {
  AgentInfo,
  CreateAgentOptionTemplateProps,
  CreateAgentRequest,
} from "@/types/agent";
import { useCreateAgent } from "./hooks/use-agent";

const CreateAgentOptionDiaLog: React.FC<CreateAgentOptionTemplateProps> = ({
  name,
  type,
  openDialog,
  onOpenChange,
  setIsLoadingCreate,
}) => {
  const { createDtMutate, isPending } = useCreateAgent(String(type));
  const [formDateAgent] = useState<AgentInfo>({
    type: name,
    name: "",
    description: "",
    documentType: "",
    selectedLLM: "",
    contentHTML: "",
    lastTime: "",
    detailLLM: "",
    versionRunBook: "",
    version: "0.0.1",
  });

  useEffect(() => {
    setIsLoadingCreate(isPending);
  }, [isPending]);


  const handleCreateAgent = (data: CreateAgentRequest) => {
    createDtMutate(data)
  };

  return (
    <Dialog open={openDialog} onOpenChange={onOpenChange}>
      <DialogContent
        onInteractOutside={(e) => e.preventDefault()}
        className="sm:max-w-[78vw] sm:min-h-[80vh] overflow-hidden px-0 pb-10 pt-10 flex flex-col"
      >
        <DialogTitle></DialogTitle>
        <FormAgent
          type={type}
          dataAgent={formDateAgent}
          onSaveAgent={handleCreateAgent}
          isLoading={isPending}
          btnLabel="Deploy"
        />
      </DialogContent>
    </Dialog>
  );
};

export default CreateAgentOptionDiaLog;
