"use client";

import Image from "next/image";
import Link from "next/link";
import { Minus, Plus, X } from "lucide-react";
import { useCart } from "../context/CartContext";
import { formatPrice } from "@/app/lib/format";

export default function CartDrawer() {
  const { items, subtotal, count, isOpen, closeCart, setQuantity, removeItem } =
    useCart();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[60]">
      <button
        type="button"
        aria-label="Close cart"
        onClick={closeCart}
        className="absolute inset-0 bg-ink/40 backdrop-blur-[2px]"
      />

      <aside className="absolute right-0 top-0 flex h-full w-full max-w-md flex-col border-l border-line bg-ivory animate-slide-in-right">
        <header className="flex items-center justify-between border-b border-line px-5 py-5 sm:px-6">
          <div>
            <p className="text-[10px] uppercase tracking-[0.24em] text-clay">
              Your bag
            </p>
            <p className="mt-1 font-display text-2xl text-ink">
              {count} {count === 1 ? "piece" : "pieces"}
            </p>
          </div>
          <button
            type="button"
            onClick={closeCart}
            aria-label="Close cart"
            className="flex h-9 w-9 items-center justify-center text-ink/60 transition-colors hover:text-burgundy"
          >
            <X size={20} strokeWidth={1.5} />
          </button>
        </header>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
            <p className="font-display text-2xl text-ink">Your bag is empty</p>
            <p className="mt-2 text-sm text-clay">
              Pieces you add will appear here.
            </p>
            <Link
              href="/product"
              onClick={closeCart}
              className="mt-7 bg-burgundy px-8 py-3.5 text-[11px] uppercase tracking-[0.22em] text-ivory transition-colors hover:bg-burgundy-deep"
            >
              Shop the collection
            </Link>
          </div>
        ) : (
          <>
            <ul className="flex-1 divide-y divide-line overflow-y-auto px-5 sm:px-6">
              {items.map((item) => (
                <li key={item.key} className="flex gap-4 py-5">
                  <div className="relative h-28 w-20 shrink-0 overflow-hidden bg-blush">
                    <Image
                      src={item.image}
                      alt={item.name}
                      fill
                      sizes="80px"
                      className="object-cover"
                    />
                  </div>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex items-start justify-between gap-3">
                      <Link
                        href={`/product/${item.productId}`}
                        onClick={closeCart}
                        className="font-display text-lg leading-tight text-ink transition-colors hover:text-burgundy"
                      >
                        {item.name}
                      </Link>
                      <button
                        type="button"
                        onClick={() => removeItem(item.key)}
                        aria-label={`Remove ${item.name}`}
                        className="mt-1 text-clay transition-colors hover:text-burgundy"
                      >
                        <X size={14} strokeWidth={1.5} />
                      </button>
                    </div>

                    <p className="mt-1 text-[10px] uppercase tracking-[0.18em] text-clay">
                      {[item.size, item.color].filter(Boolean).join(" / ") ||
                        "One size"}
                    </p>

                    <div className="mt-auto flex items-end justify-between gap-3 pt-3">
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => setQuantity(item.key, item.quantity - 1)}
                          aria-label="Decrease quantity"
                          className="flex h-7 w-7 items-center justify-center border border-line text-ink transition-colors hover:border-burgundy"
                        >
                          <Minus size={12} strokeWidth={1.5} />
                        </button>
                        <span className="w-5 text-center text-xs tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => setQuantity(item.key, item.quantity + 1)}
                          disabled={item.quantity >= item.maxStock}
                          aria-label="Increase quantity"
                          className="flex h-7 w-7 items-center justify-center border border-line text-ink transition-colors hover:border-burgundy disabled:opacity-40"
                        >
                          <Plus size={12} strokeWidth={1.5} />
                        </button>
                      </div>
                      <p className="text-sm text-ink">
                        {formatPrice(item.price * item.quantity)}
                      </p>
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            <footer className="border-t border-line px-5 pb-6 pt-5 sm:px-6">
              <div className="flex items-center justify-between text-sm">
                <span className="text-clay">Subtotal</span>
                <span className="text-ink">{formatPrice(subtotal)}</span>
              </div>
              <p className="mt-1 text-[11px] text-clay">
                Delivery calculated at checkout.
              </p>
              <Link
                href="/checkout"
                onClick={closeCart}
                className="mt-5 block bg-burgundy px-8 py-4 text-center text-[11px] uppercase tracking-[0.22em] text-ivory transition-colors hover:bg-burgundy-deep"
              >
                Checkout
              </Link>
              <Link
                href="/cart"
                onClick={closeCart}
                className="mt-3 block text-center text-[10px] uppercase tracking-[0.18em] text-clay underline decoration-line underline-offset-4 transition-colors hover:text-burgundy"
              >
                View bag
              </Link>
            </footer>
          </>
        )}
      </aside>
    </div>
  );
}
