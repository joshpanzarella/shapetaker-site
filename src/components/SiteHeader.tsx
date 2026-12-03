"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { siteNav } from "@/lib/navigation";
import { ThemeToggle } from "@/components/ThemeToggle";
import { useState, useEffect, useRef } from "react";

function isCurrent(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}

export function SiteHeader() {
  const pathname = usePathname() ?? "/";
  const [isVisible, setIsVisible] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [menuPath, setMenuPath] = useState(pathname);
  const headerRef = useRef<HTMLElement>(null);

  // A new page closes the phone menu.
  if (menuPath !== pathname) {
    setMenuPath(pathname);
    setMenuOpen(false);
  }

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;

      if (currentScrollY > lastScrollY && currentScrollY > 50) {
        setIsVisible(false);
        setMenuOpen(false);
      } else if (currentScrollY < lastScrollY) {
        setIsVisible(true);
      }

      setLastScrollY(currentScrollY);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [lastScrollY]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    const onPointer = (event: PointerEvent) => {
      if (headerRef.current && !headerRef.current.contains(event.target as Node)) setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onPointer);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onPointer);
    };
  }, [menuOpen]);

  return (
    <header
      ref={headerRef}
      className="site-header"
      style={{
        transform: isVisible ? "translateY(0)" : "translateY(-100%)",
        willChange: "transform",
        backfaceVisibility: "hidden",
      }}
    >
      <Link className="brand-mark" href="/" aria-label="SHAPETAKER home">
        <span aria-hidden="true">
          SHAPETA<span className="brand-alt-glyph">&#xf02d;</span>E<span className="brand-alt-glyph">&#xf02e;</span>
        </span>
      </Link>
      <nav className="site-nav" aria-label="primary navigation">
        {siteNav.map((item) => (
          <Link key={item.href} href={item.href} aria-label={item.label} aria-current={isCurrent(pathname, item.href) ? "page" : undefined}>
            {item.labelParts
              ? item.labelParts.map((part, i) =>
                  part.glyph
                    ? (
                        <span
                          key={i}
                          aria-hidden="true"
                          className={`nav-alch-glyph${part.className ? ` ${part.className}` : ""}`}
                          style={{
                            ...(part.fontSize ? { fontSize: part.fontSize } : {}),
                            ...(part.top ? { top: part.top } : {}),
                            ...(part.marginLeft ? { marginLeft: part.marginLeft } : {}),
                            ...(part.marginRight ? { marginRight: part.marginRight } : {}),
                            ...(part.fontFamily ? { fontFamily: part.fontFamily } : {}),
                            ...(part.fontWeight ? { fontWeight: part.fontWeight } : {}),
                          }}
                        >
                          {part.text}
                        </span>
                      )
                    : <span key={i} aria-hidden="true">{part.text}</span>
                )
              : item.label}
          </Link>
        ))}
      </nav>
      <div className="site-header__tools">
        <ThemeToggle />
        <button
          type="button"
          className="site-menu-button"
          aria-expanded={menuOpen}
          aria-controls="site-menu"
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? <X size={16} aria-hidden="true" /> : <Menu size={16} aria-hidden="true" />}
          menu
        </button>
      </div>
      <nav id="site-menu" className="site-menu" aria-label="site menu" hidden={!menuOpen}>
        <ul>
          {siteNav.map((item) => (
            <li key={item.href}>
              <Link href={item.href} aria-current={isCurrent(pathname, item.href) ? "page" : undefined} onClick={() => setMenuOpen(false)}>
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
