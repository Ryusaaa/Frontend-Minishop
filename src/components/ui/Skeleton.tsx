export interface SkeletonProps {
  className?: string;
}

export function Skeleton({ className = "" }: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={`animate-pulse rounded-[6px] bg-surface-muted motion-reduce:animate-none ${className}`.trim()}
    />
  );
}
