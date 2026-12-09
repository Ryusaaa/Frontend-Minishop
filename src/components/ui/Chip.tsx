import type { ButtonHTMLAttributes } from "react";

export interface ChipProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  active?: boolean;
}

export function Chip({ active = false, className = "", type = "button", ...props }: ChipProps) {
  return (
    <button
      type={type}
      aria-pressed={active}
      className={`inline-flex h-8 items-center rounded-full border px-3.5 text-xs font-semibold transition-all duration-150 active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent motion-reduce:transform-none motion-reduce:transition-none ${
        active
          ? "border-accent bg-accent text-white"
          : "border-border bg-surface text-fg-muted hover:border-border-strong hover:text-fg"
      } ${className}`.trim()}
      {...props}
    />
  );
}
