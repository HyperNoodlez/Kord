import { useEffect, useState } from "react";
import useSettingsStore from "../../stores/settingsStore";
import { listAudioDevices, type AudioDevice } from "../../lib/tauri";
import Section from "../ui/Section";
import Field from "../ui/Field";
import Select from "../ui/Select";
import Button from "../ui/Button";
import { toast } from "sonner";
import { RefreshCw } from "lucide-react";

export default function AudioSettings() {
  const { settings, update, save } = useSettingsStore();
  const [devices, setDevices] = useState<AudioDevice[]>([]);
  const [loading, setLoading] = useState(false);

  const loadDevices = async () => {
    setLoading(true);
    try {
      const d = await listAudioDevices();
      setDevices(d);
    } catch (e) {
      toast.error(`Failed to list audio devices: ${e}`);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadDevices();
  }, []);

  if (!settings) return null;

  const deviceOptions = [
    { value: "", label: "System Default" },
    ...devices.map((d) => ({
      value: d.name,
      label: d.name + (d.is_default ? " (Default)" : ""),
    })),
  ];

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
      <h1 className="text-2xl font-bold mb-6">Audio</h1>

      <Section
        title="Input Device"
        description="Select which microphone to use for recording"
      >
        <div className="flex gap-2">
          <div className="flex-1">
            <Field label="Microphone">
              <Select
                value={settings.input_device || ""}
                onChange={(e) =>
                  update({
                    input_device: e.target.value || null,
                  })
                }
                options={deviceOptions}
              />
            </Field>
          </div>
          <div className="pt-6">
            <Button
              variant="ghost"
              size="sm"
              onClick={loadDevices}
              disabled={loading}
            >
              <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
            </Button>
          </div>
        </div>
      </Section>

      <div className="mt-8">
        <Button variant="primary" onClick={handleSave}>
          Save Settings
        </Button>
      </div>
    </div>
  );
}
