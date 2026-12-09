"use client";

import { useContext } from "react";
import { ToastContext, type ToastContextValue } from "@/components/ui/ToastContext";

const FALLBACK_TOAST: ToastContextValue = {
  showToast: () => {},
  dismissToast: () => {},
};

export function useOptionalToast(): ToastContextValue | null {
  return useContext(ToastContext);
}

export function useToast(): ToastContextValue {
  return useContext(ToastContext) ?? FALLBACK_TOAST;
}
