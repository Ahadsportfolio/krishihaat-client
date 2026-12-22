import type { ReactNode } from "react";
import { Sprout } from "lucide-react";

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="rounded-3xl border border-dashed border-border bg-white/70 px-6 py-14 text-center">
      <div className="mx-auto mb-4 grid size-14 place-items-center rounded-2xl bg-emerald-soft text-emerald">
        <Sprout aria-hidden="true" />
      </div>
      <h2 className="text-xl font-bold">{title}</h2>
      <p className="mx-auto mt-2 max-w-md text-muted">{description}</p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
