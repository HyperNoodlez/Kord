import { useState } from "react";
import useSettingsStore from "../../stores/settingsStore";
import { testLlmConnection, listOllamaModels } from "../../lib/tauri";
import { LLM_PROVIDERS } from "../../lib/constants";
import Section from "../ui/Section";
import Field from "../ui/Field";
import Select from "../ui/Select";
import Input from "../ui/Input";
import Button from "../ui/Button";
import { toast } from "sonner";
import { Zap, Loader2 } from "lucide-react";

export default function LLMSettings() {
  const { settings, update, save } = useSettingsStore();
  const [testing, setTesting] = useState(false);
  const [ollamaModels, setOllamaModels] = useState<string[]>([]);

  if (!settings) return null;

  const handleSave = async () => {
    try {
      await save(settings);
      toast.success("Settings saved");
    } catch {
      toast.error("Failed to save settings");
    }
  };

  const handleTest = async () => {
    setTesting(true);
    try {
      await save(settings);
      const result = await testLlmConnection();
      toast.success(`Connection OK: ${result}`);
    } catch (e) {
      toast.error(`Connection failed: ${e}`);
    }
    setTesting(false);
  };

  const handleLoadOllamaModels = async () => {
    try {
      const models = await listOllamaModels(settings.llm_base_url || undefined);
      setOllamaModels(models);
      if (models.length > 0) {
        toast.success(`Found ${models.length} Ollama models`);
      } else {
        toast.info("No Ollama models found. Pull some with: ollama pull llama3.2");
      }
    } catch (e) {
      toast.error(`Failed to connect to Ollama: ${e}`);
    }
  };

  const needsApiKey =
    settings.llm_provider !== "ollama" && settings.llm_provider !== "custom";

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">LLM Provider</h1>

      <Section
        title="Provider"
        description="Choose which LLM to use for prompt optimization"
      >
        <Field label="Provider">
          <Select
            value={settings.llm_provider}
            onChange={(e) => update({ llm_provider: e.target.value })}
            options={LLM_PROVIDERS.map((p) => ({
              value: p.value,
              label: p.label,
              description: p.description,
            }))}
          />
        </Field>

        {needsApiKey && (
          <Field label="API Key">
            <Input
              type="password"
              value={settings.llm_api_key || ""}
              onChange={(e) =>
                update({ llm_api_key: e.target.value || null })
              }
              placeholder="Enter your API key..."
            />
          </Field>
        )}

        <Field label="Model">
          {settings.llm_provider === "ollama" && ollamaModels.length > 0 ? (
            <Select
              value={settings.llm_model}
              onChange={(e) => update({ llm_model: e.target.value })}
              options={ollamaModels.map((m) => ({ value: m, label: m }))}
            />
          ) : (
            <Input
              value={settings.llm_model}
              onChange={(e) => update({ llm_model: e.target.value })}
              placeholder="Model name"
            />
          )}
        </Field>

        {(settings.llm_provider === "ollama" ||
          settings.llm_provider === "custom") && (
          <Field
            label="Base URL"
            description="API endpoint URL"
          >
            <Input
              value={settings.llm_base_url || ""}
              onChange={(e) =>
                update({ llm_base_url: e.target.value || null })
              }
              placeholder={
                settings.llm_provider === "ollama"
                  ? "http://localhost:11434/v1"
                  : "http://localhost:8080/v1"
              }
            />
          </Field>
        )}
      </Section>

      <div className="flex gap-3 mt-8">
        <Button variant="primary" onClick={handleSave}>
          Save Settings
        </Button>
        <Button variant="secondary" onClick={handleTest} disabled={testing}>
          {testing ? (
            <Loader2 size={14} className="animate-spin" />
          ) : (
            <Zap size={14} />
          )}
          Test Connection
        </Button>
        {settings.llm_provider === "ollama" && (
          <Button variant="secondary" onClick={handleLoadOllamaModels}>
            Load Ollama Models
          </Button>
        )}
      </div>
    </div>
  );
}
