import Link from "next/link";
import { CONTACT } from "@/lib/site";
import {
  CREAM_IMAGE,
  CREAM_ITEM,
  FEATURED_ESSENCES,
  findEssence,
  formatINR,
  PRICES,
  SET_BOTTLES,
  SET_IMAGES,
  SET_VALUE,
  SETS,
  SHOP_ROUTES,
} from "@/lib/shop";
import { AddToCartButton } from "./AddToCart";
import { ProductSlider, type Slide } from "./ProductSlider";

export const SET_SLUG = "bach-flower-essences-set";

/** Combos first, then the cream, then popular single remedies. */
export function buildSlides(): Slide[] {
  const combos: Slide[] = (["10ml", "30ml"] as const).map((size) => ({
    key: `set-${size}`,
    href: SHOP_ROUTES.product(SET_SLUG),
    image: SET_IMAGES[size],
    alt: `Healingherbs ${size === "10ml" ? "10 ml" : "30 ml"} set of 40 Bach flower essences`,
    name: `${size === "10ml" ? "10 ml" : "30 ml"} Complete Set`,
    sub: `38 Bach essences + 2 × Five Flower`,
    tag: `Combo · Save ${formatINR(SET_VALUE[size].save)}`,
    price: formatINR(size === "10ml" ? PRICES.set10 : PRICES.set30),
    was: formatINR(SET_VALUE[size].single),
    item: SETS[size],
  }));

  const cream: Slide = {
    key: "cream",
    href: SHOP_ROUTES.product("5-flower-cream-30g"),
    image: CREAM_IMAGE,
    alt: "Healingherbs 5 Flower Cream, 30 g tube",
    name: "5 Flower Cream · 30 g",
    sub: "5 Flower with Crab Apple & Calendula",
    tag: "Skin care",
    price: formatINR(PRICES.cream30),
    item: CREAM_ITEM,
  };

  const singles: Slide[] = FEATURED_ESSENCES.flatMap((slug) => {
    const e = findEssence(slug);
    if (!e) return [];
    return [
      {
        key: slug,
        href: SHOP_ROUTES.product(slug),
        image: e.image,
        alt: `${e.name} Bach flower essence`,
        name: e.name,
        sub: "10 ml or 30 ml dropper bottle",
        price: `${formatINR(PRICES.single10)} – ${formatINR(PRICES.single30)}`,
        shelf: true,
      },
    ];
  });

  return [...combos, cream, ...singles];
}

export function FeaturedSlider({ label = "Healingherbs products" }: { label?: string }) {
  return <ProductSlider slides={buildSlides()} label={label} />;
}

function Flourish({ flip = false }: { flip?: boolean }) {
  return (
    <svg
      className="hh-flourish"
      width="30"
      height="16"
      viewBox="0 0 34 18"
      fill="none"
      aria-hidden="true"
      style={flip ? { transform: "scaleX(-1)" } : undefined}
    >
      <path d="M33 9H14" stroke="currentColor" strokeWidth="1.2" />
      <path d="M14 9c-3-5-8-7-12-6 2 3 6 6 12 6Z" fill="currentColor" opacity=".85" />
      <path d="M14 9c-3 5-8 7-12 6 2-3 6-6 12-6Z" fill="currentColor" opacity=".55" />
      <circle cx="18" cy="9" r="1.6" fill="currentColor" />
    </svg>
  );
}

export function Pill({ children, size = "md" }: { children: React.ReactNode; size?: "sm" | "md" }) {
  return (
    <div className={`hh-pill-row hh-pill-${size}`}>
      <Flourish />
      <span className="hh-pill">{children}</span>
      <Flourish flip />
    </div>
  );
}

/**
 * The two 40-bottle sets as combo offers, in the price-poster style (plum pills,
 * gold flourishes) but sized to sit comfortably inside a page.
 */
export function ComboOffers({ compact = false }: { compact?: boolean }) {
  return (
    <div className={`hh-combos${compact ? " compact" : ""}`}>
      <div className="hh-combo-grid">
        {(["10ml", "30ml"] as const).map((size) => {
          const label = size === "10ml" ? "10 ml Set" : "30 ml Set";
          const price = size === "10ml" ? PRICES.set10 : PRICES.set30;
          const v = SET_VALUE[size];
          return (
            <article className="hh-card hh-combo" key={size}>
              <Link href={SHOP_ROUTES.product(SET_SLUG)} className="hh-combo-img">
                <span className="hh-tag">Save {Math.round((v.save / v.single) * 100)}%</span>
                <img src={SET_IMAGES[size]} alt={`Healingherbs ${label} — ${SET_BOTTLES} Bach flower essences`} />
              </Link>
              <div className="hh-combo-body">
                <Pill size="sm">{label}</Pill>
                <p className="hh-combo-sub">38 Bach essences + 2 bottles of Five Flower Essence</p>
                <div className="hh-combo-price">
                  <strong>{formatINR(price)}</strong>
                  <span>
                    <s>{formatINR(v.single)}</s> if bought singly
                  </span>
                </div>
                <div className="hh-combo-acts">
                  <AddToCartButton item={SETS[size]} className="hh-btn hh-btn-plum" />
                  <Link href={SHOP_ROUTES.product(SET_SLUG)} className="hh-link">
                    What&apos;s in the set
                  </Link>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}

export function ContactBand() {
  return (
    <div className="hh-band">
      <p className="hh-band-kicker">
        <span />
        For orders and enquiries
        <span />
      </p>
      <p className="hh-band-name">Dr. Nikunj Walia</p>
      <p className="hh-band-contact">
        <a href={CONTACT.phoneHref}>{CONTACT.phone}</a>
        <i aria-hidden="true">|</i>
        <a href={CONTACT.websiteHref}>{CONTACT.website}</a>
      </p>
    </div>
  );
}
