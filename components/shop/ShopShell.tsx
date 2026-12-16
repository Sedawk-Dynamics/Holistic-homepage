import { Header } from "@/components/Header";
import { HomeFooter } from "@/components/HomeFooter";
import { ScrollProgress } from "@/components/ScrollProgress";
import { BackToTop } from "@/components/BackToTop";
// Header, footer and base type rules come from the Psychology sheet, as on the
// Matrimonial page; everything shop-specific is in app/shop.css (`hh-` classes).
import "@/app/psychology/psychology.css";

export function ShopShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="p-psychology hh-page">
      <ScrollProgress />
      <Header />
      <main>{children}</main>
      <HomeFooter />
      <BackToTop showAfter={700} />
    </div>
  );
}
