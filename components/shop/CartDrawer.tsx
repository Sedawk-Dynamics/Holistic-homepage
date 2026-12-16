"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { formatINR, SHOP_ROUTES } from "@/lib/shop";
import { useCart } from "./CartProvider";
import { QtyStepper } from "./QtyStepper";

export function CartDrawer() {
  const { items, total, drawerOpen, closeDrawer, setQty, remove } = useCart();
  const pathname = usePathname();

  // Close on navigation and on Escape.
  useEffect(() => closeDrawer(), [pathname, closeDrawer]);
  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && closeDrawer();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [drawerOpen, closeDrawer]);

  return (
    <div className={`hh-cart${drawerOpen ? " open" : ""}`} aria-hidden={!drawerOpen}>
      <div className="hh-cart-scrim" onClick={closeDrawer} />
      <aside className="hh-cart-panel" role="dialog" aria-modal="true" aria-label="Your cart">
        <div className="hh-cart-head">
          <h3>Your Cart</h3>
          <button className="hh-cart-x" onClick={closeDrawer} aria-label="Close cart">
            ×
          </button>
        </div>

        {items.length === 0 ? (
          <div className="hh-cart-empty">
            <p>Your cart is empty.</p>
            <Link href={SHOP_ROUTES.shop} className="hh-btn hh-btn-plum">
              Browse remedies
            </Link>
          </div>
        ) : (
          <>
            <ul className="hh-cart-lines">
              {items.map((item) => (
                <li key={item.sku}>
                  <img src={item.image} alt="" />
                  <div className="hh-cart-info">
                    <b>{item.name}</b>
                    <span>{item.variant}</span>
                    <div className="hh-cart-row">
                      <QtyStepper value={item.qty} onChange={(q) => setQty(item.sku, q)} />
                      <strong>{formatINR(item.price * item.qty)}</strong>
                    </div>
                    <button className="hh-link" onClick={() => remove(item.sku)}>
                      Remove
                    </button>
                  </div>
                </li>
              ))}
            </ul>
            <div className="hh-cart-foot">
              <div className="hh-cart-total">
                <span>Total</span>
                <strong>{formatINR(total)}</strong>
              </div>
              <Link href={SHOP_ROUTES.checkout} className="hh-btn hh-btn-plum hh-btn-block">
                Proceed to registration
              </Link>
              <button className="hh-btn hh-btn-ghost hh-btn-block" onClick={closeDrawer}>
                Continue shopping
              </button>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
