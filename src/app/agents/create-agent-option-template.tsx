/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import React, { useEffect, useState, useMemo } from "react";
import {
  Dialog,
  DialogContent,
  DialogOverlay,
  DialogTitle,
} from "@/components/ui/dialog";
import FormAgent from "./form-agent/form-agent";
import {
  ActionPackagesAgentItem,
  AgentInfo,
  CreateAgentOptionTemplateProps,
  CreateAgentRequest,
  EditAgentRequest,
} from "@/types/agent";
import {
  useAgentById,
  useCreateAgent,
  useUpdateAgent,
} from "./hooks/use-agent";
import { LABEL_AGENT } from "@/constants";
import LoadingContent from "@/components/custom/loading-content";
import { cn } from "@/lib/utils";
import { useVersionRunbookDetail } from "./run-book/hooks/use-run-book";
import dayjs from "@/utils/dayjs";

export default function EditAgentOptionTemplateDialog({
  id,
  openDialog,
  onOpenChange,
}: CreateAgentOptionTemplateProps) {
  const { data, isLoadingAgentById } = useAgentById(id);
  const { createDtMutate, isPending } = useCreateAgent(data?.type ?? "");
  const { dataVersionDetail } = useVersionRunbookDetail(
    data?.run_book?.name ?? "",
    data?.run_book?.version ?? ""
  );

  const formDataAgent = useMemo<AgentInfo>(() => {
    if (!data) {
      return {
        type: "",
        name: "",
        description: "",
        documentType: "",
        selectedLLM: "",
        detailLLM: "",
        contentHTML: "",
        lastTime: "",
        dataAction: [],
        versionRunBook: "",
        model: null,
        advanced_options: null,
        version: "0.0.1",
      };
    }

    return {
      type:
        data.type === LABEL_AGENT.WORKER
          ? LABEL_AGENT.TYPE_WORKER
          : LABEL_AGENT.TYPE_CONVERSATION,
      name: data.name ?? "",
      lastTime: dayjs().toISOString(),
      description: data.description,
      documentType: data.dt_id,
      selectedLLM: data.model?.provider,
      detailLLM: data.model?.name,
      dataAction: data.action_packages.map((item) => ({
        ...item,
        action_selected: item.action_selected ?? [],
      })) as ActionPackagesAgentItem[],
      versionRunBook: data.run_book?.version,
      model: data.model,
      advanced_options: data.advanced_options,
      contentHTML: "",
      version: data.version,
    };
  }, [data]);

  const handleEditAgent = (data: CreateAgentRequest) => {
    const payload = {
      ...data,
      run_book: {
        ...data.run_book,
        version: dataVersionDetail?.version,
        prompt: dataVersionDetail?.prompt,
        created_at: dayjs().toISOString(),
      },
    };
    createDtMutate(payload as CreateAgentRequest);
  };

  return (
    <Dialog open={openDialog} onOpenChange={onOpenChange}>
      <DialogOverlay
        className={cn("fixed inset-0 z-50 bg-black/50 pointer-events-none")}
      />
      <DialogContent
        onInteractOutside={(e) => e.preventDefault()}
        className="sm:max-w-[78vw] sm:max-h-[80vh] overflow-hidden px-0 pb-8 pt-10 flex flex-col">
        <DialogTitle></DialogTitle>
        {isLoadingAgentById ? (
          <div className="h-[calc(80vh-60px)] overflow-y-auto px-10 min-h-0 scrollbar-gutter-stable">
            <LoadingContent />
          </div>
        ) : (
          <FormAgent
            dataAgent={formDataAgent}
            onSaveAgent={handleEditAgent}
            btnLabel="Deploy"
            isLoading={isPending}
            id={id}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
