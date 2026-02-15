import { create } from "zustand";
import type { Settings } from "../lib/tauri";
import * as api from "../lib/tauri";

interface SettingsState {
  settings: Settings | null;
  loading: boolean;
  saving: boolean;
  load: () => Promise<void>;
  save: (settings: Settings) => Promise<void>;
  update: (partial: Partial<Settings>) => void;
  reset: () => Promise<void>;
}

const useSettingsStore = create<SettingsState>((set, get) => ({
  settings: null,
  loading: false,
  saving: false,

  load: async () => {
    set({ loading: true });
    try {
      const settings = await api.getSettings();
      set({ settings, loading: false });
    } catch (e) {
      console.error("Failed to load settings:", e);
      set({ loading: false });
    }
  },

  save: async (settings: Settings) => {
    set({ saving: true });
    try {
      await api.saveSettings(settings);
      set({ settings, saving: false });
    } catch (e) {
      console.error("Failed to save settings:", e);
      set({ saving: false });
      throw e;
    }
  },

  update: (partial: Partial<Settings>) => {
    const current = get().settings;
    if (current) {
      set({ settings: { ...current, ...partial } });
    }
  },

  reset: async () => {
    try {
      const settings = await api.resetSettings();
      set({ settings });
    } catch (e) {
      console.error("Failed to reset settings:", e);
      throw e;
    }
  },
}));

export default useSettingsStore;
