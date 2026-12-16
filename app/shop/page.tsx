import type { Metadata } from "next";
import Link from "next/link";
import { ShopShell } from "@/components/shop/ShopShell";
import { EssenceCard } from "@/components/shop/ProductCard";
import { AddToCartButton } from "@/components/shop/AddToCart";
import { ComboOffers, ContactBand, FeaturedSlider } from "@/components/shop/sections";
import { CREAM, CREAM_IMAGE, CREAM_ITEM, ESSENCES, formatINR, PRICES, SHOP_ROUTES } from "@/lib/shop";

export const metadata: Metadata = {
  title: "Shop Healingherbs Bach Flower Essences | Holistic Healing Pathways Foundation",
  description:
    "Buy original Healingherbs Bach flower essences in India — complete 40-bottle 10 ml and 30 ml combo sets, all 38 single remedies plus 5 Flower Essence, and 5 Flower Cream. Prices in rupees.",
};

const JUMPS = [
  { href: "#combos", label: "Combo Offers" },
  { href: "#essences", label: "Single Remedies" },
  { href: "#cream", label: "5 Flower Cream" },
];

export default function ShopPage() {
  return (
    <ShopShell>
      <div className="hh-shop-hero">
        <div className="hh-wrap">
          <img className="hh-home-logo" src="/images/healingherbs/healingherbs-logo.svg" alt="Healingherbs Ltd" />
          <h1>
            Healing<em>herbs</em> Bach Flower Essences
          </h1>
          <p>
            Original Bach flower essences made in England to Dr Bach&apos;s method — available from
            Holistic Healing Pathways Foundation with prices in rupees.
          </p>
          <nav className="hh-jumps" aria-label="Shop sections">
            {JUMPS.map((j) => (
              <a key={j.href} href={j.href}>
                {j.label}
              </a>
            ))}
          </nav>
        </div>
      </div>

      <div className="hh-wrap hh-shop-slider">
        <FeaturedSlider label="Featured Healingherbs products" />
      </div>

      <div className="hh-section hh-section-tint" id="combos">
        <div className="hh-wrap">
          <div className="hh-section-head">
            <span className="hh-eyebrow">Combo Offers</span>
            <h2>Complete 40-Bottle Sets</h2>
            <p>Every one of the 38 Bach essences plus two 5 Flower — the best value way to buy.</p>
          </div>
          <ComboOffers />
          <p className="hh-banner-text">
            <b>Each set:</b> 38 Bach essences + 2 bottles of Five Flower Essence
          </p>
        </div>
      </div>

      <div className="hh-section" id="essences">
        <div className="hh-wrap">
          <div className="hh-section-head">
            <span className="hh-eyebrow">Single Remedies</span>
            <h2>All {ESSENCES.length} Bach Flower Essences</h2>
            <p>
              Every remedy from Agrimony to Willow, plus 5 Flower Essence. 10 ml {formatINR(PRICES.single10)} ·
              30 ml {formatINR(PRICES.single30)}.
            </p>
          </div>
          <div className="hh-grid">
            {ESSENCES.map((essence) => (
              <EssenceCard key={essence.slug} essence={essence} />
            ))}
          </div>
        </div>
      </div>

      <div className="hh-section hh-section-tint" id="cream">
        <div className="hh-wrap">
          <div className="hh-section-head">
            <span className="hh-eyebrow">Skin Care</span>
            <h2>5 Flower Cream</h2>
          </div>
          <article className="hh-card hh-cream-feature">
            <Link href={SHOP_ROUTES.product(CREAM.slug)} className="hh-cream-feature-img">
              <img src={CREAM_IMAGE} alt="Healingherbs 5 Flower Cream, 30 g tube" />
            </Link>
            <div>
              <h3>5 Flower Cream 30g</h3>
              <div className="hh-detail-price">{formatINR(PRICES.cream30)}</div>
              <div className="hh-detail-copy">
                {CREAM.description.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </div>
              <AddToCartButton item={CREAM_ITEM} className="hh-btn hh-btn-plum" />
            </div>
          </article>
        </div>
      </div>

      <ContactBand />
    </ShopShell>
  );
}
