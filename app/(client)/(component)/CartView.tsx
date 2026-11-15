"use client";

import Image from "next/image";
import Link from "next/link";
import { Minus, Plus, X } from "lucide-react";
import { useCart } from "../context/CartContext";
import { formatPrice } from "@/app/lib/format";

export default function CartView() {
  const { items, subtotal, setQuantity, removeItem, hydrated } = useCart();

  if (!hydrated) {
    return <div className="min-h-[50vh]" />;
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-[1500px] px-5 py-20 text-center sm:px-8 lg:px-10">
        <p className="text-[10px] uppercase tracking-[0.28em] text-clay">Bag</p>
        <h1 className="mt-3 font-display text-4xl text-ink lg:text-5xl">
          Your bag is empty
        </h1>
        <p className="mt-4 text-sm text-clay">
          Add a piece to begin — new arrivals land weekly.
        </p>
        <Link
          href="/product"
          className="mt-8 inline-flex bg-burgundy px-9 py-4 text-[11px] uppercase tracking-[0.22em] text-ivory transition-colors hover:bg-burgundy-deep"
        >
          Shop the collection
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1500px] px-5 sm:px-8 lg:px-10">
      <header className="border-b border-line py-12 lg:py-16">
        <p className="text-[10px] uppercase tracking-[0.28em] text-clay">Bag</p>
        <h1 className="mt-3 font-display text-5xl leading-none text-ink lg:text-6xl">
          Your bag
        </h1>
        <p className="mt-4 text-sm text-clay">
          {items.length} {items.length === 1 ? "line" : "lines"} · Delivery
          calculated at checkout
        </p>
      </header>

      <div className="grid gap-12 py-12 lg:grid-cols-12 lg:gap-16 lg:py-16">
        <ul className="divide-y divide-line border-y border-line lg:col-span-8">
          {items.map((item) => (
            <li key={item.key} className="flex gap-5 py-6">
              <div className="relative h-36 w-28 shrink-0 overflow-hidden bg-blush">
                <Image
                  src={item.image}
                  alt={item.name}
                  fill
                  sizes="112px"
                  className="object-cover"
                />
              </div>

              <div className="flex min-w-0 flex-1 flex-col">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <Link
                      href={`/product/${item.productId}`}
                      className="font-display text-xl leading-tight text-ink transition-colors hover:text-burgundy"
                    >
                      {item.name}
                    </Link>
                    <p className="mt-1.5 text-[10px] uppercase tracking-[0.18em] text-clay">
                      {[item.size, item.color].filter(Boolean).join(" / ") ||
                        "One size"}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeItem(item.key)}
                    aria-label={`Remove ${item.name}`}
                    className="text-clay transition-colors hover:text-burgundy"
                  >
                    <X size={16} strokeWidth={1.5} />
                  </button>
                </div>

                <div className="mt-auto flex items-end justify-between gap-4 pt-4">
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setQuantity(item.key, item.quantity - 1)}
                      aria-label="Decrease quantity"
                      className="flex h-8 w-8 items-center justify-center border border-line text-ink transition-colors hover:border-burgundy"
                    >
                      <Minus size={13} strokeWidth={1.5} />
                    </button>
                    <span className="w-6 text-center text-sm tabular-nums">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => setQuantity(item.key, item.quantity + 1)}
                      disabled={item.quantity >= item.maxStock}
                      aria-label="Increase quantity"
                      className="flex h-8 w-8 items-center justify-center border border-line text-ink transition-colors hover:border-burgundy disabled:opacity-40"
                    >
                      <Plus size={13} strokeWidth={1.5} />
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

        <aside className="lg:col-span-4">
          <div className="border border-line bg-paper p-6">
            <h2 className="font-display text-2xl text-ink">Order summary</h2>
            <dl className="mt-5 space-y-3 text-sm">
              <div className="flex justify-between">
                <dt className="text-clay">Subtotal</dt>
                <dd className="text-ink">{formatPrice(subtotal)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-clay">Delivery</dt>
                <dd className="text-ink">Calculated at checkout</dd>
              </div>
            </dl>
            <div className="mt-5 flex justify-between border-t border-line pt-4">
              <span className="text-[11px] uppercase tracking-[0.18em] text-clay">
                Estimated total
              </span>
              <span className="text-base text-ink">
                {formatPrice(subtotal)}
              </span>
            </div>

            <Link
              href="/checkout"
              className="mt-6 block bg-burgundy px-8 py-4 text-center text-[11px] uppercase tracking-[0.22em] text-ivory transition-colors hover:bg-burgundy-deep"
            >
              Proceed to checkout
            </Link>
            <Link
              href="/product"
              className="mt-3 block text-center text-[10px] uppercase tracking-[0.18em] text-clay underline decoration-line underline-offset-4 transition-colors hover:text-burgundy"
            >
              Continue shopping
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
