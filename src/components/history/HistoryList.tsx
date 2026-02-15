import { useEffect } from "react";
import useHistoryStore from "../../stores/historyStore";
import HistoryEntry from "./HistoryEntry";
import Section from "../ui/Section";
import Button from "../ui/Button";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";

export default function HistoryList() {
  const { entries, loading, load, clearAll } = useHistoryStore();

  useEffect(() => {
    load();
  }, [load]);

  const handleClear = async () => {
    if (entries.length === 0) return;
    try {
      await clearAll();
      toast.success("History cleared");
    } catch {
      toast.error("Failed to clear history");
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">History</h1>
        {entries.length > 0 && (
          <Button variant="danger" size="sm" onClick={handleClear}>
            <Trash2 size={14} />
            Clear All
          </Button>
        )}
      </div>

      {loading ? (
        <p className="text-[--color-text-secondary]">Loading...</p>
      ) : entries.length === 0 ? (
        <Section title="" description="No recordings yet. Press Alt+Space to start recording.">
          <div />
        </Section>
      ) : (
        <div className="space-y-3">
          {entries.map((entry) => (
            <HistoryEntry key={entry.id} entry={entry} />
          ))}
        </div>
      )}
    </div>
  );
}
