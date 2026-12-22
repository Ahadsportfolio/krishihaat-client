const statusStyles: Record<string, string> = {
  open: "bg-emerald-100 text-emerald-900 ring-emerald-700/20",
  confirmed: "bg-emerald-100 text-emerald-900 ring-emerald-700/20",
  paid: "bg-emerald-100 text-emerald-900 ring-emerald-700/20",
  valid: "bg-emerald-100 text-emerald-900 ring-emerald-700/20",
  delivered: "bg-teal-100 text-teal-900 ring-teal-700/20",
  dispatched: "bg-sky-100 text-sky-900 ring-sky-700/20",
  pending: "bg-sky-100 text-sky-900 ring-sky-700/20",
  refund_pending: "bg-amber-100 text-amber-950 ring-amber-700/20",
  cancelled: "bg-rose-100 text-rose-900 ring-rose-700/20",
  failed: "bg-rose-100 text-rose-900 ring-rose-700/20",
  unpaid: "bg-rose-100 text-rose-900 ring-rose-700/20",
  soldout: "bg-rose-100 text-rose-900 ring-rose-700/20",
};

function labelFor(status: string) {
  if (status.toLowerCase() === "refund_pending") return "Refund pending";
  if (status.toLowerCase() === "soldout") return "Sold out";
  return status.charAt(0).toUpperCase() + status.slice(1);
}

export function StatusBadge({ status, className = "" }: { status: string; className?: string }) {
  const style = statusStyles[status.toLowerCase()] ?? "bg-slate-100 text-slate-800 ring-slate-600/20";
  return (
    <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-bold ring-1 ring-inset ${style} ${className}`}>
      {labelFor(status)}
    </span>
  );
}
