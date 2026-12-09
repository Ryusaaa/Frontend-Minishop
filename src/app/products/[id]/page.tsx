import { SiteHeader } from "@/components/layout/SiteHeader";
import { ProductDetailView } from "@/features/catalog/ProductDetailView";

export default async function ProductDetailPage({
  params,
}: Readonly<{ params: Promise<{ id: string }> }>) {
  const { id } = await params;

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1">
        <ProductDetailView productId={id} />
      </main>
    </div>
  );
}
