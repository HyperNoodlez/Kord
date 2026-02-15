import { cn } from "../../lib/utils";

interface ToggleProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
}

export default function Toggle({ checked, onChange, disabled }: ToggleProps) {
  return (
    <button
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={cn(
        "relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full transition-colors",
        "focus:outline-none focus:ring-2 focus:ring-[--color-primary]/30",
        "disabled:opacity-50 disabled:cursor-not-allowed",
        checked ? "bg-[--color-primary]" : "bg-[--color-surface-lighter]",
      )}
    >
      <span
        className={cn(
          "inline-block h-5 w-5 rounded-full bg-white shadow-sm transition-transform mt-0.5",
          checked ? "translate-x-5.5 ml-0" : "translate-x-0.5",
        )}
      />
    </button>
  );
}
