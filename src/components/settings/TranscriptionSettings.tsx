import { useEffect, useState } from "react";
import useSettingsStore from "../../stores/settingsStore";
import {
  listWhisperModels,
  downloadWhisperModel,
  getDownloadProgress,
  type WhisperModel,
  type DownloadProgress,
} from "../../lib/tauri";
import { TRANSCRIPTION_ENGINES, LANGUAGES } from "../../lib/constants";
import { formatBytes } from "../../lib/utils";
import Section from "../ui/Section";
import Field from "../ui/Field";
import Select from "../ui/Select";
import Input from "../ui/Input";
import Button from "../ui/Button";
import { toast } from "sonner";
import { Download, Check } from "lucide-react";

export default function TranscriptionSettings() {
  const { settings, update, save } = useSettingsStore();
  const [models, setModels] = useState<WhisperModel[]>([]);
  const [downloading, setDownloading] = useState<string | null>(null);
  const [progress, setProgress] = useState<DownloadProgress | null>(null);

  useEffect(() => {
    listWhisperModels().then(setModels).catch(console.error);
  }, []);

  useEffect(() => {
    if (!downloading) return;
    const interval = setInterval(async () => {
      const p = await getDownloadProgress();
      setProgress(p);
      if (!p) {
        setDownloading(null);
        listWhisperModels().then(setModels);
      }
    }, 500);
    return () => clearInterval(interval);
  }, [downloading]);

  if (!settings) return null;

  const handleDownload = async (name: string) => {
    setDownloading(name);
    try {
      await downloadWhisperModel(name);
      toast.success(`Model "${name}" downloaded`);
    } catch (e) {
      toast.error(`Download failed: ${e}`);
    }
    setDownloading(null);
    listWhisperModels().then(setModels);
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
      <h1 className="text-2xl font-bold mb-6">Transcription</h1>

      <Section title="Engine" description="Choose how your voice is transcribed to text">
        <Field label="Transcription engine">
          <Select
            value={settings.transcription_engine}
            onChange={(e) => update({ transcription_engine: e.target.value })}
            options={TRANSCRIPTION_ENGINES.map((e) => ({
              value: e.value,
              label: e.label,
              description: e.description,
            }))}
          />
        </Field>

        <Field label="Language">
          <Select
            value={settings.language}
            onChange={(e) => update({ language: e.target.value })}
            options={LANGUAGES.map((l) => ({ value: l.value, label: l.label }))}
          />
        </Field>
      </Section>

      {settings.transcription_engine === "whisper-local" && (
        <Section title="Whisper Models" description="Download and manage local whisper models">
          <div className="space-y-3">
            {models.map((model) => (
              <div
                key={model.name}
                className="flex items-center justify-between p-3 rounded-lg bg-[--color-surface-light] border border-[--color-border]"
              >
                <div>
                  <span className="text-sm font-medium">{model.name}</span>
                  <span className="text-xs text-[--color-text-secondary] ml-2">
                    {model.size_mb} MB
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  {settings.whisper_model === model.name && (
                    <span className="text-xs text-[--color-primary-light] bg-[--color-primary]/10 px-2 py-0.5 rounded">
                      Active
                    </span>
                  )}
                  {model.downloaded ? (
                    <div className="flex items-center gap-2">
                      <Check size={14} className="text-[--color-success]" />
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => update({ whisper_model: model.name })}
                      >
                        Use
                      </Button>
                    </div>
                  ) : downloading === model.name ? (
                    <div className="flex items-center gap-2">
                      <div className="w-24 h-1.5 bg-[--color-surface-lighter] rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[--color-primary] transition-all"
                          style={{
                            width: `${(progress?.progress || 0) * 100}%`,
                          }}
                        />
                      </div>
                      <span className="text-xs text-[--color-text-secondary]">
                        {progress
                          ? formatBytes(progress.downloaded_bytes)
                          : "Starting..."}
                      </span>
                    </div>
                  ) : (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDownload(model.name)}
                      disabled={downloading !== null}
                    >
                      <Download size={14} />
                      Download
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </Section>
      )}

      {settings.transcription_engine === "openai-cloud" && (
        <Section title="OpenAI API" description="Configure your OpenAI API key for cloud transcription">
          <Field label="API Key">
            <Input
              type="password"
              value={settings.openai_api_key || ""}
              onChange={(e) =>
                update({ openai_api_key: e.target.value || null })
              }
              placeholder="sk-..."
            />
          </Field>
        </Section>
      )}

      {settings.transcription_engine === "groq-cloud" && (
        <Section title="Groq API" description="Configure your Groq API key for fast cloud transcription">
          <Field label="API Key">
            <Input
              type="password"
              value={settings.groq_api_key || ""}
              onChange={(e) =>
                update({ groq_api_key: e.target.value || null })
              }
              placeholder="gsk_..."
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
