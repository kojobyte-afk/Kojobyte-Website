"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { MainNav } from "@/lib/data/navigation";
import { Logo } from "@/components/layout/logo";
import { buttonClasses } from "@/components/ui/button";
import { ChevronDownIcon, CloseIcon, MenuIcon } from "@/components/ui/icons";
import { cn } from "@/lib/utils/cn";

function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}

export function Header({ items: nav, logo, companyName }: MainNav) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const dropdownRef = useRef<HTMLLIElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const [lastPath, setLastPath] = useState(pathname);

  // Close menus on navigation.
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setMobileOpen(false);
    setDropdownOpen(false);
  }

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!dropdownOpen) return;
    const onClick = (e: MouseEvent) => {
      if (!dropdownRef.current?.contains(e.target as Node)) setDropdownOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setDropdownOpen(false);
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [dropdownOpen]);

  useEffect(() => {
    if (!mobileOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMobileOpen(false);
        menuButtonRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener("keydown", onKey);
    };
  }, [mobileOpen]);

  const linkClass = (active: boolean) =>
    cn(
      "relative rounded-md px-3 py-2 text-sm font-medium transition-colors",
      active ? "text-primary" : "text-text hover:text-primary",
    );

  return (
    <>
    <header
      className={cn(
        "sticky top-0 z-40 border-b bg-surface/95 backdrop-blur transition-shadow",
        scrolled ? "border-border shadow-[0_1px_12px_rgba(5,1,74,0.06)]" : "border-transparent",
      )}
    >
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-50 focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-white"
      >
        Skip to content
      </a>
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between gap-6 px-5 sm:px-8">
        <Logo image={logo} name={companyName} />

        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {nav.map((item) =>
              item.children ? (
                <li key={item.href} className="relative" ref={dropdownRef}>
                  <button
                    type="button"
                    className={cn(linkClass(isActive(pathname, item.href)), "inline-flex items-center gap-1")}
                    aria-expanded={dropdownOpen}
                    aria-controls="businesses-menu"
                    onClick={() => setDropdownOpen((o) => !o)}
                  >
                    {item.label}
                    <ChevronDownIcon className={cn("size-4 transition-transform", dropdownOpen && "rotate-180")} />
                  </button>
                  <div
                    id="businesses-menu"
                    hidden={!dropdownOpen}
                    className="absolute top-full left-1/2 mt-3 w-[22rem] -translate-x-1/2 rounded-lg border border-border bg-surface p-2 shadow-[0_12px_40px_rgba(5,1,74,0.12)]"
                  >
                    <ul>
                      {item.children.map((child) => (
                        <li key={child.href}>
                          <Link
                            href={child.href}
                            className="block rounded-md px-4 py-3 transition-colors hover:bg-background"
                            onClick={() => setDropdownOpen(false)}
                          >
                            <span className="block text-sm font-semibold text-text">{child.label}</span>
                            {child.description ? (
                              <span className="mt-0.5 block text-xs leading-relaxed text-muted">{child.description}</span>
                            ) : null}
                          </Link>
                        </li>
                      ))}
                      <li className="mt-1 border-t border-border pt-1">
                        <Link
                          href={item.href}
                          className="block rounded-md px-4 py-2.5 text-sm font-semibold text-primary hover:bg-background"
                          onClick={() => setDropdownOpen(false)}
                        >
                          All businesses
                        </Link>
                      </li>
                    </ul>
                  </div>
                </li>
              ) : (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={linkClass(isActive(pathname, item.href))}
                    aria-current={isActive(pathname, item.href) ? "page" : undefined}
                  >
                    {item.label}
                  </Link>
                </li>
              ),
            )}
          </ul>
        </nav>

        <div className="flex items-center gap-3">
          <Link href="/contact" className={buttonClasses("primary", "hidden sm:inline-flex")}>
            Contact Us
          </Link>
          <button
            ref={menuButtonRef}
            type="button"
            className="inline-flex size-11 items-center justify-center rounded-md text-text lg:hidden"
            aria-label="Open menu"
            aria-expanded={mobileOpen}
            aria-controls="mobile-menu"
            onClick={() => setMobileOpen(true)}
          >
            <MenuIcon />
          </button>
        </div>
      </div>

    </header>

      {/* Mobile slide-out menu, outside <header> (its backdrop-filter would contain fixed children). */}
      <div className={cn("fixed inset-0 z-50 overflow-hidden lg:hidden", !mobileOpen && "pointer-events-none")}>
      <div
        className={cn(
          "absolute inset-0 bg-navy/40 transition-opacity motion-reduce:transition-none",
          mobileOpen ? "opacity-100" : "opacity-0",
        )}
        onClick={() => setMobileOpen(false)}
        aria-hidden="true"
      />
      <div
        id="mobile-menu"
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        inert={!mobileOpen}
        className={cn(
          "absolute inset-y-0 right-0 flex w-full max-w-sm flex-col bg-surface shadow-2xl transition-transform duration-300 motion-reduce:transition-none",
          mobileOpen ? "translate-x-0" : "translate-x-full",
        )}
      >
        <div className="flex h-18 items-center justify-between border-b border-border px-5">
          <Logo image={logo} name={companyName} />
          <button
            ref={closeButtonRef}
            type="button"
            className="inline-flex size-11 items-center justify-center rounded-md text-text"
            aria-label="Close menu"
            onClick={() => {
              setMobileOpen(false);
              menuButtonRef.current?.focus();
            }}
          >
            <CloseIcon />
          </button>
        </div>
        <nav aria-label="Mobile" className="flex-1 overflow-y-auto px-5 py-6">
          <ul className="space-y-1">
            {nav.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={cn(
                    "block rounded-md px-3 py-3 text-base font-semibold",
                    isActive(pathname, item.href) ? "text-primary" : "text-text",
                  )}
                >
                  {item.label}
                </Link>
                {item.children ? (
                  <ul className="mb-2 ml-3 border-l border-border pl-3">
                    {item.children.map((child) => (
                      <li key={child.href}>
                        <Link
                          href={child.href}
                          className={cn(
                            "block rounded-md px-3 py-2.5 text-sm",
                            isActive(pathname, child.href) ? "font-semibold text-primary" : "text-muted",
                          )}
                        >
                          {child.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </li>
            ))}
          </ul>
        </nav>
        <div className="border-t border-border p-5">
          <Link href="/contact" className={buttonClasses("primary", "w-full")}>
            Contact Us
          </Link>
        </div>
      </div>
      </div>
    </>
  );
}
