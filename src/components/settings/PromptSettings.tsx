import useSettingsStore from "../../stores/settingsStore";
import { PROMPT_MODES } from "../../lib/constants";
import Section from "../ui/Section";
import Field from "../ui/Field";
import Button from "../ui/Button";
import { toast } from "sonner";

export default function PromptSettings() {
  const { settings, update, save } = useSettingsStore();
  if (!settings) return null;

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
      <h1 className="text-2xl font-bold mb-6">Prompt Mode</h1>

      <Section
        title="Optimization Mode"
        description="Choose how your voice transcript is transformed into a prompt"
      >
        <div className="grid grid-cols-2 gap-3">
          {PROMPT_MODES.map((mode) => (
            <button
              key={mode.value}
              onClick={() => update({ prompt_mode: mode.value })}
              className={`p-3 rounded-lg border text-left transition-colors ${
                settings.prompt_mode === mode.value
                  ? "border-[--color-primary] bg-[--color-primary]/10"
                  : "border-[--color-border] bg-[--color-surface-light] hover:bg-[--color-surface-lighter]"
              }`}
            >
              <div className="text-sm font-medium">{mode.label}</div>
              <div className="text-xs text-[--color-text-secondary] mt-0.5">
                {mode.description}
              </div>
            </button>
          ))}
        </div>
      </Section>

      {settings.prompt_mode === "custom" && (
        <Section
          title="Custom System Prompt"
          description="Define your own system prompt for the LLM"
        >
          <Field label="System prompt">
            <textarea
              value={settings.custom_system_prompt || ""}
              onChange={(e) =>
                update({ custom_system_prompt: e.target.value || null })
              }
              rows={6}
              placeholder="You are a prompt optimizer. Take the rough voice transcript and..."
              className="w-full px-3 py-2 text-sm rounded-lg bg-[--color-surface-light] border border-[--color-border] text-[--color-text] placeholder-[--color-text-secondary] focus:outline-none focus:border-[--color-primary] focus:ring-1 focus:ring-[--color-primary]/30 transition-colors resize-y"
            />
          </Field>
        </Section>
      )}

      <div className="mt-8">
        <Button variant="primary" onClick={handleSave}>
          Save Settings
        </Button>
      </div>
    </div>
  );
}
