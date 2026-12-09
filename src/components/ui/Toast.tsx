"use client";

import { CheckCircle2, X } from "lucide-react";

export interface ToastProps {
  message: string | null;
  onDismiss: () => void;
}

export function Toast({ message, onDismiss }: ToastProps) {
  if (!message) {
    return null;
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className="animate-toast-in fixed bottom-4 right-4 z-50 flex items-center gap-2.5 rounded-[8px] border border-border bg-fg px-4 py-3 text-sm text-white"
    >
      <CheckCircle2 className="h-4 w-4 shrink-0 text-accent-soft" aria-hidden="true" />
      <span>{message}</span>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Tutup notifikasi"
        className="ml-1 rounded p-0.5 text-white/70 hover:text-white focus-visible:outline-2 focus-visible:outline-white"
      >
        <X className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
    </div>
  );
}
