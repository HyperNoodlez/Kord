interface FieldProps {
  label: string;
  description?: string;
  children: React.ReactNode;
  horizontal?: boolean;
}

export default function Field({ label, description, children, horizontal }: FieldProps) {
  if (horizontal) {
    return (
      <div className="flex items-center justify-between py-2">
        <div>
          <label className="text-sm font-medium">{label}</label>
          {description && (
            <p className="text-xs text-[--color-text-secondary] mt-0.5">
              {description}
            </p>
          )}
        </div>
        <div>{children}</div>
      </div>
    );
  }

  return (
    <div className="space-y-1.5">
      <label className="text-sm font-medium block">{label}</label>
      {description && (
        <p className="text-xs text-[--color-text-secondary]">{description}</p>
      )}
      {children}
    </div>
  );
}
