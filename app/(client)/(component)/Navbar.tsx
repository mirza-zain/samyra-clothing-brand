"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Menu, Search, ShoppingBag, X } from "lucide-react";
import { useCart } from "../context/CartContext";

const primaryLinks = [
  { name: "New In", href: "/product?category=new-arrivals" },
  { name: "Clothing", href: "/product?category=clothes" },
  { name: "Hijabs", href: "/product?category=hijabs" },
];

const secondaryLinks = [
  { name: "Track Order", href: "/track" },
  { name: "Contact", href: "/contact" },
];

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const { count, openCart, hydrated } = useCart();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = menuOpen || searchOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen, searchOpen]);

  const submitSearch = (event: React.FormEvent) => {
    event.preventDefault();
    const query = searchTerm.trim();
    setSearchOpen(false);
    setMenuOpen(false);
    router.push(query ? `/product?q=${encodeURIComponent(query)}` : "/product");
  };

  return (
    <>
      {/* Announcement */}
      <div className="bg-burgundy text-ivory">
        <div className="mx-auto flex h-9 max-w-[1500px] items-center justify-center gap-3 px-4 text-[10px] uppercase tracking-[0.22em]">
          <span className="hidden text-ivory/70 sm:inline">
            Delivery calculated at checkout
          </span>
          <span className="hidden text-ivory/30 sm:inline">•</span>
          <span>Nationwide shipping across Pakistan</span>
        </div>
      </div>

      <header
        className={`sticky top-0 z-40 border-b border-line bg-ivory/95 backdrop-blur-md transition-shadow duration-300 ${
          scrolled ? "shadow-[0_1px_24px_rgba(26,22,19,0.07)]" : ""
        }`}
      >
        <div className="relative mx-auto flex h-20 max-w-[1500px] items-center justify-between px-5 sm:px-8 lg:h-24 lg:px-10">
          {/* Desktop navigation */}
          <nav className="hidden items-center gap-9 lg:flex">
            {primaryLinks.map((link) => (
              <Link
                key={link.name}
                href={link.href}
                className={`text-[11px] uppercase tracking-[0.18em] transition-colors duration-200 ${
                  pathname === link.href
                    ? "text-burgundy"
                    : "text-ink/70 hover:text-burgundy"
                }`}
              >
                {link.name}
              </Link>
            ))}
          </nav>

          {/* Mobile menu trigger */}
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-label="Open menu"
            className="-ml-2 flex h-10 w-10 items-center justify-center text-ink transition-colors hover:text-burgundy lg:hidden"
          >
            <Menu size={22} strokeWidth={1.5} />
          </button>

          {/* Wordmark */}
          <Link
            href="/"
            aria-label="Samyra home"
            className="absolute left-1/2 -translate-x-1/2"
          >
            <span className="pl-[0.4em] font-display text-[26px] tracking-[0.4em] text-burgundy transition-opacity hover:opacity-80 lg:text-[30px]">
              SAMYRA
            </span>
          </Link>

          {/* Actions */}
          <div className="flex items-center gap-1 sm:gap-2">
            <button
              type="button"
              aria-label="Search pieces"
              onClick={() => setSearchOpen(true)}
              className="hidden h-10 w-10 items-center justify-center text-ink/70 transition-colors hover:text-burgundy sm:flex"
            >
              <Search size={19} strokeWidth={1.5} />
            </button>
            <button
              type="button"
              aria-label={`Open cart${hydrated && count > 0 ? ` (${count} items)` : ""}`}
              onClick={openCart}
              className="relative flex h-10 items-center justify-center px-2 text-ink transition-colors hover:text-burgundy"
            >
              <ShoppingBag size={20} strokeWidth={1.5} />
              {hydrated && count > 0 && (
                <span className="absolute -right-0.5 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-burgundy px-1 text-[9px] font-medium leading-none text-ivory">
                  {count}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Search overlay */}
      {searchOpen && (
        <div className="fixed inset-0 z-50">
          <button
            type="button"
            aria-label="Close search"
            onClick={() => setSearchOpen(false)}
            className="absolute inset-0 bg-ink/40 backdrop-blur-sm"
          />
          <div className="relative mx-auto mt-24 w-[calc(100%-2rem)] max-w-xl border border-line bg-ivory p-6 sm:p-8">
            <div className="flex items-center justify-between gap-4">
              <p className="text-[10px] uppercase tracking-[0.24em] text-clay">
                Search pieces
              </p>
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                aria-label="Close search"
                className="text-clay transition-colors hover:text-burgundy"
              >
                <X size={18} strokeWidth={1.5} />
              </button>
            </div>
            <form onSubmit={submitSearch} className="mt-5 flex items-center gap-3 border-b border-line pb-3 focus-within:border-burgundy">
              <Search size={17} strokeWidth={1.5} className="text-clay" />
              <input
                autoFocus
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                placeholder="Lawn suit, hijab, burgundy…"
                className="w-full bg-transparent py-1 text-sm text-ink placeholder:text-clay/60 focus:outline-none"
              />
              <button
                type="submit"
                className="shrink-0 bg-burgundy px-4 py-2 text-[10px] uppercase tracking-[0.16em] text-ivory transition-colors hover:bg-burgundy-deep"
              >
                Search
              </button>
            </form>
            <p className="mt-3 text-[11px] text-clay">
              Search by name or description across the collection.
            </p>
          </div>
        </div>
      )}

      {/* Mobile drawer */}
      {menuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Close menu"
            onClick={() => setMenuOpen(false)}
            className="absolute inset-0 bg-ink/40 backdrop-blur-sm"
          />
          <div className="animate-slide-in-left absolute inset-y-0 left-0 flex w-full max-w-sm flex-col bg-ivory">
            <div className="flex items-center justify-between border-b border-line px-6 py-5">
              <span className="font-display text-xl tracking-[0.4em] text-burgundy">
                SAMYRA
              </span>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                aria-label="Close menu"
                className="flex h-9 w-9 items-center justify-center text-ink transition-colors hover:text-burgundy"
              >
                <X size={20} strokeWidth={1.5} />
              </button>
            </div>

            <nav className="flex-1 px-6 py-8">
              <ul className="divide-y divide-line border-b border-line">
                {[...primaryLinks, ...secondaryLinks].map((link) => (
                  <li key={link.name}>
                    <Link
                      href={link.href}
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center justify-between py-4 font-display text-2xl text-ink transition-colors hover:text-burgundy"
                    >
                      {link.name}
                      <span aria-hidden className="text-clay">
                        →
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            <div className="border-t border-line px-6 py-6">
              <p className="text-[10px] uppercase tracking-[0.22em] text-clay">
                Karachi, Pakistan
              </p>
              <p className="mt-2 text-sm text-clay">hello@samyra.com</p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
