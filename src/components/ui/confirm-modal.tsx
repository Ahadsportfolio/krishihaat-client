"use client";

import { useEffect } from "react";
import { AlertTriangle } from "lucide-react";

type ConfirmModalProps = {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
};

export function ConfirmModal({
  open,
  title,
  description,
  confirmLabel = "Continue",
  onConfirm,
  onCancel,
}: ConfirmModalProps) {
  useEffect(() => {
    if (!open) return;
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") onCancel();
    };
    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [open, onCancel]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[100] grid place-items-center bg-slate-950/55 p-4" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onCancel()}>
      <section
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-title"
        aria-describedby="confirm-description"
        className="w-full max-w-md rounded-3xl bg-white p-7 shadow-2xl"
      >
        <div className="mb-4 grid size-12 place-items-center rounded-2xl bg-amber-100 text-amber-900">
          <AlertTriangle aria-hidden="true" />
        </div>
        <h2 id="confirm-title" className="text-xl font-bold">{title}</h2>
        <p id="confirm-description" className="mt-2 leading-7 text-muted">{description}</p>
        <div className="mt-7 flex justify-end gap-3">
          <button className="btn btn-ghost rounded-full" onClick={onCancel}>Go back</button>
          <button className="btn rounded-full border-0 bg-emerald text-white hover:bg-emerald-dark" onClick={onConfirm}>{confirmLabel}</button>
        </div>
      </section>
    </div>
  );
}
