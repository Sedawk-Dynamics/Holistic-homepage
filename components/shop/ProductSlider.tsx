"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Sellable } from "@/lib/shop";
import { useCart } from "./CartProvider";
import { CartIcon } from "./AddToCart";

export type Slide = {
  key: string;
  href: string;
  image: string;
  alt: string;
  name: string;
  /** Small line under the name, e.g. "38 essences + 2 × 5 Flower". */
  sub: string;
  /** Corner badge, e.g. "Combo offer". */
  tag?: string;
  price: string;
  /** Struck-through comparison price for combos. */
  was?: string;
  /** Present → "Add to cart"; absent → "Choose size" link (single remedies). */
  item?: Sellable;
  /** Healingherbs' bottle shots stop mid-label; sit that edge on the card's divider. */
  shelf?: boolean;
};

const AUTO_MS = 4500;

export function ProductSlider({ slides, label }: { slides: Slide[]; label: string }) {
  const track = useRef<HTMLDivElement>(null);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);
  const paused = useRef(false);
  const { add } = useCart();

  const update = useCallback(() => {
    const el = track.current;
    if (!el) return;
    setAtStart(el.scrollLeft < 8);
    setAtEnd(el.scrollLeft + el.clientWidth >= el.scrollWidth - 8);
  }, []);

  const step = useCallback((dir: 1 | -1) => {
    const el = track.current;
    if (!el) return;
    const card = el.querySelector<HTMLElement>(".hh-slide");
    const amount = card ? card.offsetWidth + 18 : el.clientWidth * 0.8;
    el.scrollBy({ left: dir * amount, behavior: "smooth" });
  }, []);

  useEffect(() => {
    update();
    const el = track.current;
    if (!el) return;
    el.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      el.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [update]);

  // Gentle auto-advance; loops back to the start. Off for reduced motion.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => {
      const el = track.current;
      if (!el || paused.current || document.hidden) return;
      if (el.scrollLeft + el.clientWidth >= el.scrollWidth - 8) {
        el.scrollTo({ left: 0, behavior: "smooth" });
      } else {
        step(1);
      }
    }, AUTO_MS);
    return () => window.clearInterval(id);
  }, [step]);

  const pause = () => (paused.current = true);
  const resume = () => (paused.current = false);

  return (
    <div
      className="hh-slider"
      role="region"
      aria-roledescription="carousel"
      aria-label={label}
      onMouseEnter={pause}
      onMouseLeave={resume}
      onFocus={pause}
      onBlur={resume}
      onTouchStart={pause}
    >
      <button
        type="button"
        className="hh-slider-nav prev"
        onClick={() => step(-1)}
        disabled={atStart}
        aria-label="Previous products"
      >
        ‹
      </button>
      <div className="hh-slider-track" ref={track}>
        {slides.map((s) => (
          <article className="hh-slide" key={s.key} aria-roledescription="slide">
            <Link href={s.href} className={`hh-slide-img${s.shelf ? " hh-shelf" : ""}`}>
              {s.tag && <span className="hh-tag">{s.tag}</span>}
              <img src={s.image} alt={s.alt} loading="lazy" />
            </Link>
            <div className="hh-slide-body">
              <h3>
                <Link href={s.href}>{s.name}</Link>
              </h3>
              <p>{s.sub}</p>
              <div className="hh-slide-price">
                <strong>{s.price}</strong>
                {s.was && <s>{s.was}</s>}
              </div>
              {s.item ? (
                <button type="button" className="hh-btn hh-btn-plum hh-btn-block" onClick={() => add(s.item!)}>
                  <CartIcon />
                  Add to cart
                </button>
              ) : (
                <Link href={s.href} className="hh-btn hh-btn-gold hh-btn-block">
                  Choose size
                </Link>
              )}
            </div>
          </article>
        ))}
      </div>
      <button
        type="button"
        className="hh-slider-nav next"
        onClick={() => step(1)}
        disabled={atEnd}
        aria-label="Next products"
      >
        ›
      </button>
    </div>
  );
}
