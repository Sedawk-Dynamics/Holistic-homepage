"use client";

import { CartIcon } from "./AddToCart";
import { useCart } from "./CartProvider";

/** Header cart icon with a live item count. */
export function CartButton() {
  const { count, ready, openDrawer } = useCart();
  return (
    <button type="button" className="hh-cart-btn" onClick={openDrawer} aria-label={`Open cart, ${count} items`}>
      <CartIcon size={20} />
      {ready && count > 0 && <span className="hh-cart-badge">{count}</span>}
    </button>
  );
}
