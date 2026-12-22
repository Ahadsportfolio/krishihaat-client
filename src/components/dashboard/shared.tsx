"use client";

import type { ReactNode } from "react";
import { AlertCircle, LoaderCircle } from "lucide-react";

export function formatBDT(value: number) {
  return new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatDate(value: string | Date) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "—"
    : new Intl.DateTimeFormat("en-BD", { dateStyle: "medium" }).format(date);
}

export function PageHeading({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
      <div>
        {eyebrow && <p className="mb-2 text-xs font-bold uppercase tracking-[0.16em] text-emerald">{eyebrow}</p>}
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">{title}</h1>
        {description && <p className="mt-2 max-w-2xl leading-7 text-muted">{description}</p>}
      </div>
      {action}
    </div>
  );
}

export function StatCard({
  label,
  value,
  detail,
  icon,
}: {
  label: string;
  value: string | number;
  detail?: string;
  icon: ReactNode;
}) {
  return (
    <article className="rounded-3xl border border-border bg-white p-5 shadow-sm sm:p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-muted">{label}</p>
          <p className="tabular-nums mt-3 font-display text-2xl font-extrabold tracking-tight sm:text-3xl">{value}</p>
          {detail && <p className="mt-2 text-xs text-muted">{detail}</p>}
        </div>
        <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-emerald-soft text-emerald">{icon}</span>
      </div>
    </article>
  );
}

export function StatGrid({ children }: { children: ReactNode }) {
  return <div className="mb-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{children}</div>;
}

export function LoadingState({ label = "Loading dashboard data…" }: { label?: string }) {
  return (
    <div className="flex min-h-52 items-center justify-center gap-3 rounded-3xl border border-border bg-white text-sm font-medium text-muted">
      <LoaderCircle className="animate-spin text-emerald" size={20} aria-hidden="true" />
      {label}
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div role="alert" className="rounded-3xl border border-rose-200 bg-rose-50 p-5 text-rose-950">
      <div className="flex items-start gap-3">
        <AlertCircle className="mt-0.5 shrink-0" size={20} aria-hidden="true" />
        <div className="flex-1">
          <p className="font-bold">We couldn’t load this information</p>
          <p className="mt-1 text-sm leading-6">{message}</p>
          {onRetry && <button className="btn btn-sm mt-4 rounded-full border-rose-300 bg-white" onClick={onRetry}>Try again</button>}
        </div>
      </div>
    </div>
  );
}

export function TableShell({ children }: { children: ReactNode }) {
  return <div className="overflow-x-auto rounded-2xl border border-border bg-white shadow-sm"><table className="table table-zebra min-w-[760px]">{children}</table></div>;
}

export function EmptyTableRow({ columns, message }: { columns: number; message: string }) {
  return <tr><td colSpan={columns} className="py-12 text-center text-muted">{message}</td></tr>;
}

export function FormField({
  label,
  children,
  className = "",
}: {
  label: string;
  children: ReactNode;
  className?: string;
}) {
  return <label className={`form-control w-full ${className}`}><span className="label-text mb-1.5 font-semibold">{label}</span>{children}</label>;
}

export const inputClass = "w-full rounded-xl border border-border bg-white px-3.5 py-3 text-slate-900 transition focus:border-emerald focus:outline-none focus:ring-2 focus:ring-emerald/15";
export const selectClass = "w-full rounded-xl border border-border bg-white px-3.5 py-3 text-slate-900 transition focus:border-emerald focus:outline-none focus:ring-2 focus:ring-emerald/15";
export const textareaClass = "textarea textarea-bordered min-h-28 w-full rounded-xl border-border bg-white";
export const tableHeadClass = "bg-[#f3f7f2] text-xs font-bold uppercase tracking-wide text-slate";
