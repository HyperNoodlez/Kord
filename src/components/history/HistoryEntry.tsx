import { useState } from "react";
import type { HistoryEntry as HistoryEntryType } from "../../lib/tauri";
import useHistoryStore from "../../stores/historyStore";
import { formatRelativeTime, formatDuration, truncate } from "../../lib/utils";
import Button from "../ui/Button";
import { Copy, Trash2, ChevronDown, ChevronUp } from "lucide-react";
import { toast } from "sonner";

interface Props {
  entry: HistoryEntryType;
}

export default function HistoryEntry({ entry }: Props) {
  const [expanded, setExpanded] = useState(false);
  const { remove } = useHistoryStore();

  const handleCopy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success("Copied to clipboard");
    } catch {
      toast.error("Failed to copy");
    }
  };

  const handleDelete = async () => {
    try {
      await remove(entry.id);
    } catch {
      toast.error("Failed to delete");
    }
  };

  const displayText = entry.optimized_prompt || entry.raw_transcript;

  return (
    <div className="rounded-lg border border-[--color-border] bg-[--color-surface-light] overflow-hidden">
      <div className="p-3 flex items-start gap-3">
        <div className="flex-1 min-w-0">
          <p className="text-sm">{truncate(displayText, 120)}</p>
          <div className="flex items-center gap-3 mt-1.5">
            <span className="text-xs text-[--color-text-secondary]">
              {formatRelativeTime(entry.created_at)}
            </span>
            <span className="text-xs text-[--color-text-secondary]">
              {formatDuration(entry.duration_secs)}
            </span>
            <span className="text-xs text-[--color-primary-light] bg-[--color-primary]/10 px-1.5 py-0.5 rounded">
              {entry.prompt_mode}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => handleCopy(displayText)}
          >
            <Copy size={13} />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setExpanded(!expanded)}
          >
            {expanded ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
          </Button>
          <Button variant="ghost" size="sm" onClick={handleDelete}>
            <Trash2 size={13} />
          </Button>
        </div>
      </div>

      {expanded && (
        <div className="border-t border-[--color-border] p-3 space-y-3">
          <div>
            <p className="text-xs font-medium text-[--color-text-secondary] mb-1">
              Raw Transcript
            </p>
            <p className="text-sm bg-[--color-surface] p-2 rounded">
              {entry.raw_transcript}
            </p>
          </div>
          {entry.optimized_prompt && (
            <div>
              <p className="text-xs font-medium text-[--color-text-secondary] mb-1">
                Optimized Prompt
              </p>
              <p className="text-sm bg-[--color-surface] p-2 rounded">
                {entry.optimized_prompt}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
