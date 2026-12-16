"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { LMS_URL, LOGO_ALT, LOGO_HEADER, NAV_LINKS, ROUTES } from "@/lib/site";
import { CartButton } from "@/components/shop/CartButton";

type HeaderProps = {
  /** Where the logo points. Home links to its own hero anchor. */
  brandHref?: string;
  /** Contact scrolls to its own form instead of leaving the page. */
  bookHref?: string;
};

export function Header({
  brandHref = ROUTES.home,
  bookHref = ROUTES.contact,
}: HeaderProps) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  // A section's link stays lit on its sub-pages too, e.g. the Nadi topic pages.
  const isActive = (href: string) =>
    pathname === href || (href !== "/" && pathname.startsWith(`${href}/`));

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header id="hdr" className={scrolled ? "scrolled" : undefined}>
      <div className="wrap nav">
        <Link className="brand" href={brandHref}>
          <img src={LOGO_HEADER} alt={LOGO_ALT} />
        </Link>
        <nav className={`links${menuOpen ? " open" : ""}`}>
          {NAV_LINKS.map((link) =>
            link.external ? (
              // Plain anchor, same tab: the href is another origin, so there is
              // nothing for Link to prefetch or client-navigate.
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
              >
                {link.label}
              </a>
            ) : (
              <Link
                key={link.href}
                href={link.href}
                className={isActive(link.href) ? "active" : undefined}
                onClick={() => setMenuOpen(false)}
              >
                {link.label}
              </Link>
            )
          )}
          {/* Only shown inside the opened mobile menu (see #hdr rules in globals.css). */}
          <Link href={ROUTES.shop} className="nav-mobile-only" onClick={() => setMenuOpen(false)}>
            Shop
          </Link>
          <Link
            href={bookHref}
            className="nav-mobile-only nav-book"
            onClick={() => setMenuOpen(false)}
          >
            Book a Session
          </Link>
          <a
            href={LMS_URL}
            className="nav-mobile-only nav-lms"
            onClick={() => setMenuOpen(false)}
          >
            Login to LMS
          </a>
        </nav>
        <div className="nav-cta">
          <a href={LMS_URL} className="pill pill-purple nav-lms-pill">
            Login to LMS
          </a>
          <Link href={ROUTES.shop} className="pill pill-gold">
            Shop
          </Link>
          <Link href={bookHref} className="btn btn-primary nav-book-btn">
            Book a Session
          </Link>
          <CartButton />
          <button
            className="menu-btn"
            aria-label="Menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((open) => !open)}
          >
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#3D1578"
              strokeWidth="2"
              strokeLinecap="round"
            >
              <path d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
        </div>
      </div>
    </header>
  );
}
