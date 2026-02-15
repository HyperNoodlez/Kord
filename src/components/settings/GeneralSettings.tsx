import useSettingsStore from "../../stores/settingsStore";
import Section from "../ui/Section";
import Field from "../ui/Field";
import Select from "../ui/Select";
import Input from "../ui/Input";
import Toggle from "../ui/Toggle";
import Button from "../ui/Button";
import { toast } from "sonner";

export default function GeneralSettings() {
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
      <h1 className="text-2xl font-bold mb-6">General</h1>

      <Section title="Appearance">
        <Field label="Theme">
          <Select
            value={settings.theme}
            onChange={(e) => update({ theme: e.target.value })}
            options={[
              { value: "system", label: "System" },
              { value: "light", label: "Light" },
              { value: "dark", label: "Dark" },
            ]}
          />
        </Field>
      </Section>

      <Section title="Hotkey">
        <Field
          label="Global shortcut"
          description="Press this key combo anywhere to start/stop recording"
        >
          <Input
            value={settings.hotkey}
            onChange={(e) => update({ hotkey: e.target.value })}
            placeholder="Alt+Space"
          />
        </Field>
        <Field label="Hotkey mode">
          <Select
            value={settings.hotkey_mode}
            onChange={(e) => update({ hotkey_mode: e.target.value })}
            options={[
              {
                value: "toggle",
                label: "Toggle",
                description: "Press to start, press again to stop",
              },
              {
                value: "push-to-talk",
                label: "Push to Talk",
                description: "Hold to record, release to stop",
              },
            ]}
          />
        </Field>
      </Section>

      <Section title="Startup">
        <Field label="Launch at startup" horizontal>
          <Toggle
            checked={settings.launch_at_startup}
            onChange={(v) => update({ launch_at_startup: v })}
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
