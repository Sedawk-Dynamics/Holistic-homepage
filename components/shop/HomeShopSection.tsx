import Link from "next/link";
import { ESSENCES, formatINR, PRICES, SHOP_ROUTES } from "@/lib/shop";
import { ComboOffers, FeaturedSlider } from "./sections";

/**
 * Home page shop teaser: a short heading, the product slider (combos lead it),
 * then the two combo offers. Everything links through to /shop.
 */
export function HomeShopSection() {
  return (
    <section className="hh-home" id="healingherbs" aria-labelledby="healingherbs-title">
      <div className="hh-wrap">
        <div className="hh-home-head">
          <div>
            <img className="hh-home-logo" src="/images/healingherbs/healingherbs-logo.svg" alt="Healingherbs Ltd" />
            <h2 id="healingherbs-title">
              Healing<em>herbs</em> Bach Flower Essences
            </h2>
            <p>
              Original English Bach flower essences, now from our foundation. {ESSENCES.length} single
              remedies from {formatINR(PRICES.single10)}, complete 40-bottle sets and 5 Flower Cream.
            </p>
          </div>
          <Link href={SHOP_ROUTES.shop} className="hh-btn hh-btn-gold hh-home-all">
            View all products →
          </Link>
        </div>

        <FeaturedSlider />

        <div className="hh-home-combo-head">
          <span className="hh-eyebrow">Combo Offers</span>
          <h3>Complete sets — every remedy in one box</h3>
        </div>
        <ComboOffers compact />
      </div>
    </section>
  );
}
