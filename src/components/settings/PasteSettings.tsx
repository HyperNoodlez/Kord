import useSettingsStore from "../../stores/settingsStore";
import { PASTE_METHODS } from "../../lib/constants";
import Section from "../ui/Section";
import Field from "../ui/Field";
import Select from "../ui/Select";
import Input from "../ui/Input";
import Toggle from "../ui/Toggle";
import Button from "../ui/Button";
import { toast } from "sonner";

export default function PasteSettings() {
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
      <h1 className="text-2xl font-bold mb-6">Paste</h1>

      <Section
        title="Paste Method"
        description="How the optimized prompt is pasted into your focused application"
      >
        <Field label="Method">
          <Select
            value={settings.paste_method}
            onChange={(e) => update({ paste_method: e.target.value })}
            options={PASTE_METHODS.map((m) => ({
              value: m.value,
              label: m.label,
              description: m.description,
            }))}
          />
        </Field>

        <Field
          label="Paste delay (ms)"
          description="Delay before pasting after overlay hides (increase if paste doesn't work)"
        >
          <Input
            type="number"
            min={0}
            max={2000}
            step={50}
            value={settings.paste_delay_ms}
            onChange={(e) =>
              update({ paste_delay_ms: parseInt(e.target.value) || 100 })
            }
          />
        </Field>

        <Field
          label="Auto-submit after paste"
          description="Automatically press Enter after pasting (useful for chat apps)"
          horizontal
        >
          <Toggle
            checked={settings.auto_submit}
            onChange={(v) => update({ auto_submit: v })}
          />
        </Field>
      </Section>

      <div className="mt-8">
        <Button variant="primary" onClick={handleSave}>
          Save Settings
        </Button>
      </div>
    </div>
  );
}
