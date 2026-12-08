import type { ReactNode } from "react";

export function PageHeading({
  eyebrow = "[MOCK DATA]",
  title,
  description,
  action
}: {
  eyebrow?: string;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-gold">{eyebrow}</p>
        <h2 className="mt-2 text-2xl font-bold tracking-tight text-charcoal">{title}</h2>
        <p className="mt-1 max-w-3xl text-sm leading-6 text-charcoal/60">{description}</p>
      </div>
      {action}
    </div>
  );
}
