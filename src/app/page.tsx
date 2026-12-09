import { Suspense } from "react";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { CatalogSkeleton } from "@/features/catalog/CatalogSkeleton";
import { CatalogView } from "@/features/catalog/CatalogView";

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1">
        <Suspense
          fallback={
            <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
              <CatalogSkeleton />
            </div>
          }
        >
          <CatalogView />
        </Suspense>
      </main>
    </div>
  );
}
