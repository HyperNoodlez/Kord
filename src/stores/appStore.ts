import { create } from "zustand";

export type SettingsTab =
  | "general"
  | "audio"
  | "transcription"
  | "llm"
  | "prompt"
  | "paste"
  | "vocabulary"
  | "history";

interface AppState {
  activeTab: SettingsTab;
  setActiveTab: (tab: SettingsTab) => void;
}

const useAppStore = create<AppState>((set) => ({
  activeTab: "general",
  setActiveTab: (tab) => set({ activeTab: tab }),
}));

export default useAppStore;
