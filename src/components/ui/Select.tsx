import { cn } from "../../lib/utils";

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  options: readonly { value: string; label: string; description?: string }[];
}

export default function Select({
  options,
  className,
  ...props
}: SelectProps) {
  return (
    <select
      className={cn(
        "w-full px-3 py-2 text-sm rounded-lg appearance-none",
        "bg-[--color-surface-light] border border-[--color-border]",
        "text-[--color-text]",
        "focus:outline-none focus:border-[--color-primary] focus:ring-1 focus:ring-[--color-primary]/30",
        "transition-colors cursor-pointer",
        className,
      )}
      {...props}
    >
      {options.map((opt) => (
        <option key={opt.value} value={opt.value}>
          {opt.label}
          {opt.description ? ` — ${opt.description}` : ""}
        </option>
      ))}
    </select>
  );
}
