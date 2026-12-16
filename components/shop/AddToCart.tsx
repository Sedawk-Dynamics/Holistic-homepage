"use client";

import { useState } from "react";
import { essenceItem, formatINR, PRICES, type Sellable, type ScrapedProduct, type Size } from "@/lib/shop";
import { useCart } from "./CartProvider";

/** A single button that drops a fixed product in the cart and opens the drawer. */
export function AddToCartButton({
  item,
  className = "hh-btn hh-btn-gold",
  label = "Add to cart",
}: {
  item: Sellable;
  className?: string;
  label?: string;
}) {
  const { add } = useCart();
  return (
    <button type="button" className={className} onClick={() => add(item)}>
      <CartIcon />
      {label}
    </button>
  );
}

/** Size picker (10 ml / 30 ml) + add button for one Bach essence. */
export function EssencePicker({ essence, compact = false }: { essence: ScrapedProduct; compact?: boolean }) {
  const { add } = useCart();
  const [size, setSize] = useState<Size>("10ml");
  return (
    <div className={`hh-picker${compact ? " compact" : ""}`}>
      <div className="hh-sizes" role="radiogroup" aria-label={`${essence.name} bottle size`}>
        {(["10ml", "30ml"] as const).map((s) => (
          <button
            key={s}
            type="button"
            role="radio"
            aria-checked={size === s}
            className={size === s ? "on" : undefined}
            onClick={() => setSize(s)}
          >
            {s === "10ml" ? "10 ml" : "30 ml"}
            <small>{formatINR(s === "10ml" ? PRICES.single10 : PRICES.single30)}</small>
          </button>
        ))}
      </div>
      <button type="button" className="hh-btn hh-btn-gold hh-btn-block" onClick={() => add(essenceItem(essence, size))}>
        <CartIcon />
        Add to cart
      </button>
    </div>
  );
}

export function CartIcon({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="9" cy="21" r="1" />
      <circle cx="20" cy="21" r="1" />
      <path d="M1 1h4l2.7 13.4a2 2 0 0 0 2 1.6h9.7a2 2 0 0 0 2-1.6L23 6H6" />
    </svg>
  );
}
