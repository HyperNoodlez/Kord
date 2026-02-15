import { cn } from "../../lib/utils";

type InputProps = React.InputHTMLAttributes<HTMLInputElement>;

export default function Input({ className, ...props }: InputProps) {
  return (
    <input
      className={cn(
        "w-full px-3 py-2 text-sm rounded-lg",
        "bg-[--color-surface-light] border border-[--color-border]",
        "text-[--color-text] placeholder-[--color-text-secondary]",
        "focus:outline-none focus:border-[--color-primary] focus:ring-1 focus:ring-[--color-primary]/30",
        "transition-colors",
        className,
      )}
      {...props}
    />
  );
}
