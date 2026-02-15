interface SectionProps {
  title: string;
  description?: string;
  children: React.ReactNode;
}

export default function Section({ title, description, children }: SectionProps) {
  return (
    <section className="mb-8">
      <h2 className="text-lg font-semibold mb-1">{title}</h2>
      {description && (
        <p className="text-sm text-[--color-text-secondary] mb-4">
          {description}
        </p>
      )}
      <div className="space-y-4">{children}</div>
    </section>
  );
}
