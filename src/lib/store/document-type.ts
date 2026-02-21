import { create } from "zustand";
import { DocumentTypeApiItem } from "@/types/document-type";
import { DtConfigExtractResponse } from "@/types/dt-content-configuration";

interface DocumentItemState {
  items: DocumentTypeApiItem[];
  setItems: (items: DocumentTypeApiItem[]) => void;
  addItem: (item: DocumentTypeApiItem) => void;
  deleteItem: (id: string) => void;
  editItem: (id: string) => void;
  getItemById: (id: string) => DocumentTypeApiItem | undefined;
}

export const useDocumentItemStore = create<DocumentItemState>((set, get) => ({
  items: [],
  setItems: (items) => set({ items }),
  addItem: (item) =>
    set((state) => ({
      items: [item, ...state.items],
    })),
  deleteItem: (id) =>
    set((state) => ({
      items: state.items.filter((item) => item.dt_id !== id),
    })),
  editItem: (id) => {
    console.log(id);
  },
  getItemById: (id) => get().items.find((item) => item.dt_id === id),
}));

interface DtDiscoverAnnotateState {
  data: DtConfigExtractResponse | null;
  setData: (dt: DtConfigExtractResponse) => void;
  resetData: () => void;
}

export const useDtDiscoverAnnotateStore = create<DtDiscoverAnnotateState>(
  (set) => ({
    data: null,
    setData: (dt) => set({ data: dt }),
    resetData: () => set(() => ({ data: null })),
  })
);
