import { useEffect } from "react";
import {
  Settings,
  Mic,
  Languages,
  Brain,
  MessageSquare,
  ClipboardPaste,
  BookOpen,
  History,
} from "lucide-react";
import useAppStore, { type SettingsTab } from "./stores/appStore";
import useSettingsStore from "./stores/settingsStore";
import GeneralSettings from "./components/settings/GeneralSettings";
import AudioSettings from "./components/settings/AudioSettings";
import TranscriptionSettings from "./components/settings/TranscriptionSettings";
import LLMSettings from "./components/settings/LLMSettings";
import PromptSettings from "./components/settings/PromptSettings";
import PasteSettings from "./components/settings/PasteSettings";
import VocabularySettings from "./components/settings/VocabularySettings";
import HistoryView from "./components/history/HistoryList";

const TABS: { id: SettingsTab; label: string; icon: React.ReactNode }[] = [
  { id: "general", label: "General", icon: <Settings size={18} /> },
  { id: "audio", label: "Audio", icon: <Mic size={18} /> },
  {
    id: "transcription",
    label: "Transcription",
    icon: <Languages size={18} />,
  },
  { id: "llm", label: "LLM", icon: <Brain size={18} /> },
  { id: "prompt", label: "Prompt", icon: <MessageSquare size={18} /> },
  { id: "paste", label: "Paste", icon: <ClipboardPaste size={18} /> },
  { id: "vocabulary", label: "Vocabulary", icon: <BookOpen size={18} /> },
  { id: "history", label: "History", icon: <History size={18} /> },
];

function App() {
  const { activeTab, setActiveTab } = useAppStore();
  const { load, loading } = useSettingsStore();

  useEffect(() => {
    load();
  }, [load]);

  const renderContent = () => {
    switch (activeTab) {
      case "general":
        return <GeneralSettings />;
      case "audio":
        return <AudioSettings />;
      case "transcription":
        return <TranscriptionSettings />;
      case "llm":
        return <LLMSettings />;
      case "prompt":
        return <PromptSettings />;
      case "paste":
        return <PasteSettings />;
      case "vocabulary":
        return <VocabularySettings />;
      case "history":
        return <HistoryView />;
      default:
        return <GeneralSettings />;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-[--color-text-secondary]">Loading...</div>
      </div>
    );
  }

  return (
    <div className="flex h-screen">
      {/* Sidebar */}
      <nav className="w-52 border-r border-[--color-border] bg-[--color-surface] flex flex-col">
        <div className="p-4 border-b border-[--color-border]">
          <h1 className="text-lg font-semibold text-[--color-primary-light]">
            Kord
          </h1>
          <p className="text-xs text-[--color-text-secondary] mt-0.5">
            by OpenVoice
          </p>
        </div>
        <div className="flex-1 py-2">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`w-full flex items-center gap-3 px-4 py-2.5 text-sm transition-colors ${
                activeTab === tab.id
                  ? "bg-[--color-primary]/15 text-[--color-primary-light] border-r-2 border-[--color-primary]"
                  : "text-[--color-text-secondary] hover:bg-[--color-surface-light] hover:text-[--color-text]"
              }`}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </div>
        <div className="p-4 border-t border-[--color-border]">
          <p className="text-xs text-[--color-text-secondary]">v0.1.0</p>
        </div>
      </nav>

      {/* Content */}
      <main className="flex-1 overflow-y-auto p-6">{renderContent()}</main>
    </div>
  );
}

export default App;
