"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Menu, Search, ShoppingBag, X } from "lucide-react";
import { useCart } from "../context/CartContext";
import { LotusMark } from "./SamyraLogo";

const navLinks = [
  { name: "Shop", href: "/#shop" },
  { name: "Story", href: "/#story" },
  { name: "Order", href: "/#how-to-order" },
  { name: "Contact", href: "/#contact" },
];

const drawerLinks = [
  { name: "Shop the Edit", href: "/#shop" },
  { name: "All Pieces", href: "/product" },
  { name: "Our Story", href: "/#story" },
  { name: "How to Order", href: "/#how-to-order" },
  { name: "Policies", href: "/#policies" },
  { name: "Track Order", href: "/track" },
  { name: "Contact", href: "/contact" },
];

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [scrolled, setScrolled] = useState(false);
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
      <header
        className={`sticky top-0 z-40 border-b border-ivory/10 bg-burgundy text-sand transition-shadow duration-300 ${
          scrolled ? "shadow-[0_4px_24px_rgba(26,10,12,0.28)]" : ""
        }`}
      >
        <div className="mx-auto flex h-16 max-w-[1400px] items-center justify-between px-4 sm:h-20 sm:px-8 lg:px-10">
          {/* Brand mark + wordmark */}
          <Link
            href="/"
            aria-label="Samyra home"
            className="flex flex-col items-center text-sand transition-opacity hover:opacity-85"
          >
            <LotusMark className="h-5 w-auto sm:h-6" />
            <span className="mt-0.5 font-display text-[11px] tracking-[0.22em] sm:text-xs">
              SAMYRA
            </span>
          </Link>

          {/* Navigation links */}
          <nav className="flex items-center gap-3.5 sm:gap-7 lg:gap-9">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                href={link.href}
                className="text-[10px] uppercase tracking-[0.16em] text-sand/85 transition-colors hover:text-ivory sm:text-[11px] sm:tracking-[0.2em]"
              >
                {link.name}
              </Link>
            ))}
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-1 sm:gap-2">
            <button
              type="button"
              aria-label="Search pieces"
              onClick={() => setSearchOpen(true)}
              className="hidden h-9 w-9 items-center justify-center text-sand/80 transition-colors hover:text-ivory sm:flex"
            >
              <Search size={17} strokeWidth={1.5} />
            </button>

            <button
              type="button"
              aria-label={`Open bag${hydrated && count > 0 ? ` (${count} items)` : ""}`}
              onClick={openCart}
              className="relative flex h-9 items-center justify-center px-1.5 text-sand/90 transition-colors hover:text-ivory"
            >
              <ShoppingBag size={18} strokeWidth={1.5} />
              {hydrated && count > 0 && (
                <span className="absolute -right-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-sand px-1 text-[9px] font-medium leading-none text-burgundy">
                  {count}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="Open menu"
              className="flex h-9 w-9 items-center justify-center text-sand/85 transition-colors hover:text-ivory lg:hidden"
            >
              <Menu size={19} strokeWidth={1.5} />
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
            className="absolute inset-0 bg-ink/50 backdrop-blur-sm"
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
            <form
              onSubmit={submitSearch}
              className="mt-5 flex items-center gap-3 border-b border-line pb-3 focus-within:border-burgundy"
            >
              <Search size={17} strokeWidth={1.5} className="text-clay" />
              <input
                autoFocus
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                placeholder="Burgundy kurta, chocolate kurta…"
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
            className="absolute inset-0 bg-ink/50 backdrop-blur-sm"
          />
          <div className="animate-slide-in-left absolute inset-y-0 left-0 flex w-full max-w-sm flex-col bg-burgundy text-sand">
            <div className="flex items-center justify-between border-b border-ivory/15 px-6 py-5">
              <div className="flex items-center gap-2.5">
                <LotusMark className="h-6 w-auto" />
                <span className="font-display text-lg tracking-[0.3em]">
                  SAMYRA
                </span>
              </div>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                aria-label="Close menu"
                className="flex h-9 w-9 items-center justify-center text-sand/80 transition-colors hover:text-ivory"
              >
                <X size={20} strokeWidth={1.5} />
              </button>
            </div>

            <nav className="flex-1 overflow-y-auto px-6 py-6">
              <ul className="divide-y divide-ivory/15 border-b border-ivory/15">
                {drawerLinks.map((link) => (
                  <li key={link.name}>
                    <Link
                      href={link.href}
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center justify-between py-4 font-display text-2xl text-sand transition-colors hover:text-ivory"
                    >
                      {link.name}
                      <span aria-hidden className="text-sand/50">
                        →
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            <div className="border-t border-ivory/15 px-6 py-6 text-xs text-sand/75">
              <p className="uppercase tracking-[0.2em]">@samyraofficial._</p>
              <p className="mt-1.5">Samyra.pk@gmail.com</p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
