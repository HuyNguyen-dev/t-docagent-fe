import { useEffect, useRef, useState } from "react";
import { getToken } from "@/services/auth";
import { API_URL } from "@/constants/api-url";
import { fetchEventSource } from "@microsoft/fetch-event-source";

interface DocUpdate {
  doc_id: string;
  loading_percent?: number;
  status?: "Success" | "Fail" | "Failed" | "In Process";
}
export function useKnowledgeStream(knowledgeId: string) {
  const [stateUpdates, setStateUpdates] = useState<Record<string, DocUpdate>>({});
  const controllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    if (controllerRef.current || !knowledgeId) return;

    const token = getToken();
    const controller = new AbortController();
    controllerRef.current = controller;

    fetchEventSource(
      `${process.env.NEXT_PUBLIC_API_BASE_URL}${API_URL.KNOWLEDGE.KNOWLEDGE_BASE}/${API_URL.KNOWLEDGE.DATASETS}/${knowledgeId}/${API_URL.KNOWLEDGE.EVENTS}/${API_URL.KNOWLEDGE.STREAM}`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "text/event-stream",
        },
        signal: controller.signal,
        openWhenHidden: true,
        onmessage(event) {
          try {
            const update = JSON.parse(event.data);
            if (update.type === "heartbeat") return;
            if (update && update.doc_id) {
              setStateUpdates((prev) => ({
                ...prev,
                [update.doc_id]: update,
              }));
            }
          } catch (error) {
            console.error("❌ Failed to parse SSE data", error);
          }
        },
        onerror(err) {
          console.error("❌ SSE connection error:", err);
        },
      }
    );

    return () => {
      controller.abort();
      controllerRef.current = null;
    };
  }, [knowledgeId]);

  return stateUpdates;
}