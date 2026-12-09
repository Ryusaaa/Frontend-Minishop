import { Skeleton } from "@/components/ui/Skeleton";

export function CatalogSkeleton() {
  return (
    <div
      aria-label="Memuat katalog"
      className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4"
    >
      {Array.from({ length: 8 }).map((_, index) => (
        <div key={index} className="overflow-hidden rounded-[8px] border border-border bg-surface">
          <Skeleton className="aspect-[4/5] w-full rounded-none" />
          <div className="space-y-2.5 p-3.5">
            <Skeleton className="h-3 w-20" />
            <Skeleton className="h-4 w-3/4" />
            <div className="flex items-center justify-between pt-2">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-8 w-16" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
