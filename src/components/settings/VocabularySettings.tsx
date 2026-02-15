import { useState } from "react";
import useSettingsStore from "../../stores/settingsStore";
import Section from "../ui/Section";
import Input from "../ui/Input";
import Button from "../ui/Button";
import { toast } from "sonner";
import { Plus, X } from "lucide-react";

export default function VocabularySettings() {
  const { settings, update, save } = useSettingsStore();
  const [newWord, setNewWord] = useState("");

  if (!settings) return null;

  const handleAdd = () => {
    const word = newWord.trim();
    if (!word) return;
    if (settings.vocabulary.includes(word)) {
      toast.info("Word already in vocabulary");
      return;
    }
    update({ vocabulary: [...settings.vocabulary, word] });
    setNewWord("");
  };

  const handleRemove = (word: string) => {
    update({ vocabulary: settings.vocabulary.filter((w) => w !== word) });
  };

  const handleSave = async () => {
    try {
      await save(settings);
      toast.success("Settings saved");
    } catch {
      toast.error("Failed to save settings");
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Vocabulary</h1>

      <Section
        title="Custom Words"
        description="Add domain-specific words to improve transcription accuracy (e.g., product names, technical terms)"
      >
        <div className="flex gap-2">
          <Input
            value={newWord}
            onChange={(e) => setNewWord(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleAdd()}
            placeholder="Add a word..."
          />
          <Button variant="secondary" onClick={handleAdd}>
            <Plus size={14} />
            Add
          </Button>
        </div>

        {settings.vocabulary.length > 0 ? (
          <div className="flex flex-wrap gap-2 mt-3">
            {settings.vocabulary.map((word) => (
              <span
                key={word}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm rounded-lg bg-[--color-surface-light] border border-[--color-border]"
              >
                {word}
                <button
                  onClick={() => handleRemove(word)}
                  className="text-[--color-text-secondary] hover:text-[--color-error] transition-colors"
                >
                  <X size={12} />
                </button>
              </span>
            ))}
          </div>
        ) : (
          <p className="text-sm text-[--color-text-secondary] mt-3">
            No custom words added yet.
          </p>
        )}
      </Section>

      <div className="mt-8">
        <Button variant="primary" onClick={handleSave}>
          Save Settings
        </Button>
      </div>
    </div>
  );
}
