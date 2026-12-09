"use client";

import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { ToastViewport, type ToastData, type ToastTone } from "@/components/ui/Toast";

export interface ShowToastOptions {
  title?: string;
  message: string;
  tone?: ToastTone;
  durationMs?: number;
}

export interface ToastContextValue {
  showToast: (input: string | ShowToastOptions) => void;
  dismissToast: (id: number) => void;
}

export const ToastContext = createContext<ToastContextValue | null>(null);

const DEFAULT_DURATION_MS = 3200;
const MAX_VISIBLE_TOASTS = 3;

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastData[]>([]);
  const nextIdRef = useRef<number>(1);
  const timersRef = useRef<Map<number, ReturnType<typeof setTimeout>>>(new Map());

  const dismissToast = useCallback((id: number) => {
    const timer = timersRef.current.get(id);
    if (timer) {
      clearTimeout(timer);
      timersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const showToast = useCallback(
    (input: string | ShowToastOptions) => {
      const options: ShowToastOptions = typeof input === "string" ? { message: input } : input;
      const id = nextIdRef.current;
      nextIdRef.current += 1;

      const duration = options.durationMs ?? DEFAULT_DURATION_MS;
      const entry: ToastData = {
        id,
        title: options.title,
        message: options.message,
        tone: options.tone ?? "success",
        durationMs: duration,
      };

      setToasts((prev) => {
        const next = [...prev, entry];
        if (next.length > MAX_VISIBLE_TOASTS) {
          const removed = next.slice(0, next.length - MAX_VISIBLE_TOASTS);
          for (const item of removed) {
            const staleTimer = timersRef.current.get(item.id);
            if (staleTimer) {
              clearTimeout(staleTimer);
              timersRef.current.delete(item.id);
            }
          }
          return next.slice(-MAX_VISIBLE_TOASTS);
        }
        return next;
      });

      const timer = setTimeout(() => {
        dismissToast(id);
      }, duration);
      timersRef.current.set(id, timer);
    },
    [dismissToast],
  );

  useEffect(() => {
    const activeTimers = timersRef.current;
    return () => {
      for (const timer of activeTimers.values()) {
        clearTimeout(timer);
      }
      activeTimers.clear();
    };
  }, []);

  const value = useMemo<ToastContextValue>(
    () => ({ showToast, dismissToast }),
    [showToast, dismissToast],
  );

  return (
    <ToastContext.Provider value={value}>
      {children}
      <ToastViewport toasts={toasts} onDismiss={dismissToast} />
    </ToastContext.Provider>
  );
}
