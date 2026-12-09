import { Minus, Plus } from "lucide-react";

export interface QuantityStepperProps {
  value: number;
  min?: number;
  max: number;
  onChange: (nextValue: number) => void;
  disabled?: boolean;
  label?: string;
}

export function QuantityStepper({
  value,
  min = 1,
  max,
  onChange,
  disabled = false,
  label = "Jumlah",
}: QuantityStepperProps) {
  const canDecrement = !disabled && value > min;
  const canIncrement = !disabled && value < max;

  return (
    <div
      className="inline-flex h-9 items-center rounded-[6px] border border-border bg-surface"
      role="group"
      aria-label={label}
    >
      <button
        type="button"
        onClick={() => onChange(value - 1)}
        disabled={!canDecrement}
        aria-label={`Kurangi ${label.toLowerCase()}`}
        className="flex h-full w-8 items-center justify-center border-r border-border text-fg transition-colors duration-150 hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:text-fg-muted/50 motion-reduce:transition-none"
      >
        <Minus className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
      <span
        className="min-w-9 px-2 text-center font-mono text-sm font-semibold text-fg"
        aria-live="polite"
      >
        {value}
      </span>
      <button
        type="button"
        onClick={() => onChange(value + 1)}
        disabled={!canIncrement}
        aria-label={`Tambah ${label.toLowerCase()}`}
        className="flex h-full w-8 items-center justify-center border-l border-border text-fg transition-colors duration-150 hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:text-fg-muted/50 motion-reduce:transition-none"
      >
        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
    </div>
  );
}
