"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

const navigationLinks = [
  { href: "/", label: "Home" },
  { href: "/#how-it-works", label: "How It Works" },
  { href: "/#services", label: "Services" },
  { href: "/past-work", label: "Past Work" },
  { href: "/quote", label: "Contact" },
  { href: "/#about", label: "About" },
  { href: "/blog", label: "Resources" },
  { href: "/learning-materials", label: "Learning Materials" },
];

export default function SiteHeader({ subtitle }) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButtonRef = useRef(null);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  function handleMenuKeyDown(event) {
    if (event.key === "Escape") {
      setMenuOpen(false);
      menuButtonRef.current?.focus();
    }
  }

  return (
    <header className="site-header">
      <Link className="brand" href="/" aria-label="ExamGuard home" onClick={() => setMenuOpen(false)}>
        <img src="/assets/img/Examguard-logo.webp" alt="" />
        <span><strong>ExamGuard</strong>{subtitle && <small>{subtitle}</small>}</span>
      </Link>
      <button
        ref={menuButtonRef}
        className="site-menu-toggle"
        type="button"
        aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
        aria-expanded={menuOpen}
        aria-controls="site-navigation"
        onClick={() => setMenuOpen((open) => !open)}
      >
        <span />
        <span />
        <span />
      </button>
      <nav
        id="site-navigation"
        className={`site-nav${menuOpen ? " is-open" : ""}`}
        aria-label="Primary navigation"
        onKeyDown={handleMenuKeyDown}
      >
        {navigationLinks.map(({ href, label }) => (
          <Link
            key={href}
            href={href}
            aria-current={pathname === href ? "page" : undefined}
            onClick={() => setMenuOpen(false)}
          >
            {label}
          </Link>
        ))}
      </nav>
      <Link className="button button-primary" href="/quote" onClick={() => setMenuOpen(false)}>
        Get a quote
      </Link>
    </header>
  );
}
