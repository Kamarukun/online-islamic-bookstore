import { CheckoutPage } from "@/components/checkout/checkout-page";
import { getCurrentVerifiedPartner } from "@/lib/supabase/commerce-identity";

export const metadata = {
  title: "Checkout Simulasi — Darul Ilmi",
  description: "Tinjau keranjang, estimasi pengiriman, Koin Ilmu, dan skema pembayaran simulasi."
};

export default async function CheckoutRoute() {
  const verifiedPartner = await getCurrentVerifiedPartner();
  return <CheckoutPage verifiedPartner={verifiedPartner} />;
}
