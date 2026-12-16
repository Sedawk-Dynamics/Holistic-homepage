import type { Metadata } from "next";
import { ShopShell } from "@/components/shop/ShopShell";
import { Checkout } from "@/components/shop/Checkout";

export const metadata: Metadata = {
  title: "Checkout | Holistic Healing Pathways Foundation",
  robots: { index: false },
};

export default function CheckoutPage() {
  return (
    <ShopShell>
      <div className="hh-wrap">
        <Checkout />
      </div>
    </ShopShell>
  );
}
