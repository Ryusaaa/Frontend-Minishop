import { SiteHeader } from "@/components/layout/SiteHeader";
import { CheckoutView } from "@/features/checkout/CheckoutView";

export default function CheckoutPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1">
        <CheckoutView />
      </main>
    </div>
  );
}
