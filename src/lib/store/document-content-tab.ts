import { create } from "zustand";
import { DOCUMENT_CONTENT_TAB, KNOWLEDGE_CONTENT_TAB } from "@/constants";

interface TabState {
  defaultTab: string;
  setDefaultTab: (tab: string) => void;
}

export const useTabStore = create<TabState>((set) => ({
  defaultTab: DOCUMENT_CONTENT_TAB.DASHBOARD,
  setDefaultTab: (tab) => set({ defaultTab: tab }),
}));

export const useTabKnowledge = create<TabState>((set) => ({
  defaultTab: KNOWLEDGE_CONTENT_TAB.DATA_SOURCE,
  setDefaultTab: (tab) => set({ defaultTab: tab }),
}));
