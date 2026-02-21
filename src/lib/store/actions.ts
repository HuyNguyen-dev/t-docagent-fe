import { create } from "zustand";
import { ActionServiceListResponse } from "@/types/actions";

interface ActionState {
  // Data state
  items: ActionServiceListResponse[];
  searchParams: string;
  page: number;
  pageSize: number;
  
  // Actions
  setItems: (items: ActionServiceListResponse[]) => void;
  setSearchParams: (search: string) => void;
  setPage: (page: number) => void;
  setPageSize: (pageSize: number) => void;
  
  // CRUD operations on local state
  addItem: (item: ActionServiceListResponse) => void;
  updateItem: (id: string, item: ActionServiceListResponse) => void;
  deleteItem: (id: string) => void;
  getItemById: (id: string) => ActionServiceListResponse | undefined;
  
  // Reset functions
  reset: () => void;
}

const initialState = {
  items: [],
  searchParams: "",
  page: 1,
  pageSize: 20,
};

export const useActionStore = create<ActionState>((set, get) => ({
  ...initialState,
  
  // Basic setters
  setItems: (items) => set({ items }),
  setSearchParams: (searchParams) => set({ searchParams }),
  setPage: (page) => set({ page }),
  setPageSize: (pageSize) => set({ pageSize }),
  
  // CRUD operations
  addItem: (item) =>
    set((state) => ({
      items: [item, ...state.items],
    })),
    
  updateItem: (id, updatedItem) =>
    set((state) => ({
      items: state.items.map((item) => 
        item.id === id ? updatedItem : item
      ),
    })),
    
  deleteItem: (id) =>
    set((state) => ({
      items: state.items.filter((item) => item.id !== id),
    })),
    
  getItemById: (id) => 
    get().items.find((item) => item.id === id),
    
  reset: () => set(initialState),
})); 