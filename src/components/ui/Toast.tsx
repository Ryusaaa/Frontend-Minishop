"use client";

import { AlertCircle, AlertTriangle, CheckCircle2, Info, X } from "lucide-react";
import { useSyncExternalStore } from "react";
import { createPortal } from "react-dom";

export type ToastTone = "success" | "info" | "warning" | "error";

export interface ToastData {
  id: number;
  title?: string;
  message: string;
  tone: ToastTone;
  durationMs: number;
}

export interface ToastProps {
  message: string | null;
  title?: string;
  tone?: ToastTone;
  durationMs?: number;
  onDismiss: () => void;
}

export interface ToastViewportProps {
  toasts: ToastData[];
  onDismiss: (id: number) => void;
}

function emptySubscribe() {
  return () => {};
}

const TONE_STYLES: Record<
  ToastTone,
  { container: string; iconWrap: string; accentBar: string; icon: typeof CheckCircle2 }
> = {
  success: {
    container: "border-accent/25 bg-surface",
    iconWrap: "bg-accent-soft text-accent",
    accentBar: "bg-accent",
    icon: CheckCircle2,
  },
  info: {
    container: "border-border-strong bg-surface",
    iconWrap: "bg-surface-muted text-fg",
    accentBar: "bg-fg",
    icon: Info,
  },
  warning: {
    container: "border-warning/30 bg-surface",
    iconWrap: "bg-warning-soft text-warning",
    accentBar: "bg-warning",
    icon: AlertTriangle,
  },
  error: {
    container: "border-danger/30 bg-surface",
    iconWrap: "bg-danger-soft text-danger",
    accentBar: "bg-danger",
    icon: AlertCircle,
  },
};

export function ToastCard({
  title,
  message,
  tone = "success",
  durationMs = 3200,
  onDismiss,
}: {
  title?: string;
  message: string;
  tone?: ToastTone;
  durationMs?: number;
  onDismiss: () => void;
}) {
  const style = TONE_STYLES[tone];
  const Icon = style.icon;

  return (
    <div
      role="status"
      aria-live="polite"
      className={`animate-toast-in pointer-events-auto relative flex w-full items-start gap-3 overflow-hidden rounded-[10px] border px-4 py-3 text-sm shadow-xl ${style.container}`}
    >
      <span
        className={`animate-pop-in flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${style.iconWrap}`}
        aria-hidden="true"
      >
        <Icon className="h-4 w-4" />
      </span>
      <div className="min-w-0 flex-1 pt-0.5">
        {title ? <p className="text-xs font-semibold text-fg">{title}</p> : null}
        <p className={`${title ? "mt-0.5 text-xs text-fg-muted" : "text-sm font-medium text-fg"}`}>
          {message}
        </p>
      </div>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Tutup notifikasi"
        className="rounded-[6px] p-1 text-fg-muted transition-colors duration-150 hover:bg-surface-muted hover:text-fg focus-visible:outline-2 focus-visible:outline-accent motion-reduce:transition-none"
      >
        <X className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
      <span
        aria-hidden="true"
        style={{ animationDuration: `${durationMs}ms` }}
        className={`animate-toast-progress absolute right-0 bottom-0 left-0 h-0.5 opacity-80 ${style.accentBar}`}
      />
    </div>
  );
}

export function Toast({
  message,
  title,
  tone = "success",
  durationMs = 2500,
  onDismiss,
}: ToastProps) {
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );

  if (!message || !isClient) {
    return null;
  }

  return createPortal(
    <div className="pointer-events-none fixed top-4 left-1/2 z-[60] w-[calc(100vw-2rem)] max-w-md -translate-x-1/2">
      <ToastCard
        title={title}
        message={message}
        tone={tone}
        durationMs={durationMs}
        onDismiss={onDismiss}
      />
    </div>,
    document.body,
  );
}

export function ToastViewport({ toasts, onDismiss }: ToastViewportProps) {
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );

  if (!isClient || toasts.length === 0) {
    return null;
  }

  return createPortal(
    <div
      aria-label="Notifikasi aktivitas"
      className="pointer-events-none fixed top-4 left-1/2 z-[60] flex w-[calc(100vw-2rem)] max-w-md -translate-x-1/2 flex-col gap-2.5"
    >
      {toasts.map((toast) => (
        <ToastCard
          key={toast.id}
          title={toast.title}
          message={toast.message}
          tone={toast.tone}
          durationMs={toast.durationMs}
          onDismiss={() => onDismiss(toast.id)}
        />
      ))}
    </div>,
    document.body,
  );
}
