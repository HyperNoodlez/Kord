import { create } from "zustand";
import type { HistoryEntry } from "../lib/tauri";
import * as api from "../lib/tauri";

interface HistoryState {
  entries: HistoryEntry[];
  loading: boolean;
  load: (limit?: number, offset?: number) => Promise<void>;
  remove: (id: string) => Promise<void>;
  clearAll: () => Promise<void>;
}

const useHistoryStore = create<HistoryState>((set) => ({
  entries: [],
  loading: false,

  load: async (limit = 50, offset = 0) => {
    set({ loading: true });
    try {
      const entries = await api.getHistory(limit, offset);
      set({ entries, loading: false });
    } catch (e) {
      console.error("Failed to load history:", e);
      set({ loading: false });
    }
  },

  remove: async (id: string) => {
    try {
      await api.deleteHistoryEntry(id);
      set((state) => ({
        entries: state.entries.filter((e) => e.id !== id),
      }));
    } catch (e) {
      console.error("Failed to delete history entry:", e);
    }
  },

  clearAll: async () => {
    try {
      await api.clearHistory();
      set({ entries: [] });
    } catch (e) {
      console.error("Failed to clear history:", e);
    }
  },
}));

export default useHistoryStore;
