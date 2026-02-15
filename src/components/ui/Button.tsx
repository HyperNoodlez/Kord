import { cn } from "../../lib/utils";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "danger" | "ghost";
  size?: "sm" | "md";
}

export default function Button({
  variant = "secondary",
  size = "md",
  className,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-colors",
        "focus:outline-none focus:ring-2 focus:ring-[--color-primary]/30",
        "disabled:opacity-50 disabled:cursor-not-allowed",
        size === "sm" && "px-3 py-1.5 text-xs",
        size === "md" && "px-4 py-2 text-sm",
        variant === "primary" &&
          "bg-[--color-primary] text-white hover:bg-[--color-primary-dark]",
        variant === "secondary" &&
          "bg-[--color-surface-light] text-[--color-text] border border-[--color-border] hover:bg-[--color-surface-lighter]",
        variant === "danger" &&
          "bg-[--color-error]/10 text-[--color-error] border border-[--color-error]/20 hover:bg-[--color-error]/20",
        variant === "ghost" &&
          "text-[--color-text-secondary] hover:text-[--color-text] hover:bg-[--color-surface-light]",
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}
