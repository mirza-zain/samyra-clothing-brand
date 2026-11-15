"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Check,
  Heart,
  Minus,
  Plus,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
  Truck,
} from "lucide-react";

export interface ProductDetail {
  id: string;
  name: string;
  price: number;
  image: string;
  category: string;
  isSoldOut?: boolean;
  isNew?: boolean;
  description: string;
  fabric: string;
  sizes: string[];
  colors: string[];
}

const swatches: Record<string, string> = {
  Ivory: "#F3EDE2",
  Blush: "#D9B4B8",
  Sage: "#9CAE9B",
  Midnight: "#1C1B22",
  Emerald: "#2F5D4A",
  Burgundy: "#661013",
  Crimson: "#8E1B24",
  Olive: "#6B6B45",
  Mustard: "#C79A3B",
  Rust: "#A4552F",
  "Powder Blue": "#C3D3DE",
  "Rose Gold": "#C9A08E",
  Champagne: "#E3D2B4",
  Mint: "#C7DBC9",
  Lavender: "#C9C2DA",
  "Pearl White": "#F5F2EA",
};

const currency = new Intl.NumberFormat("en-PK", { maximumFractionDigits: 0 });

const categoryLabel: Record<string, string> = {
  clothes: "Clothing",
  hijabs: "Hijabs",
};

const assurances = [
  { icon: Truck, label: "Free delivery over Rs 5,000" },
  { icon: RotateCcw, label: "Easy exchanges within 7 days" },
  { icon: ShieldCheck, label: "Secure checkout" },
];

export default function ProductDetailClient({
  product,
}: {
  product: ProductDetail;
}) {
  const [size, setSize] = useState("");
  const [color, setColor] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [wishlisted, setWishlisted] = useState(false);
  const [added, setAdded] = useState(false);
  const [sizeError, setSizeError] = useState(false);

  const soldOut = Boolean(product.isSoldOut);

  const handleAdd = () => {
    if (product.sizes.length > 0 && size === "") {
      setSizeError(true);
      return;
    }
    setSizeError(false);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 2200);
  };

  return (
    <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
      {/* Image */}
      <div className="relative aspect-[3/4] overflow-hidden bg-blush lg:sticky lg:top-28 lg:self-start">
        <Image
          src={product.image}
          alt={product.name}
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 50vw"
          className="object-cover"
        />

        <div className="absolute left-4 top-4 flex flex-col items-start gap-2">
          {product.isNew && (
            <span className="bg-ivory/95 px-2.5 py-1 text-[9px] uppercase tracking-[0.18em] text-burgundy">
              New
            </span>
          )}
          {soldOut && (
            <span className="bg-ink/85 px-2.5 py-1 text-[9px] uppercase tracking-[0.18em] text-ivory">
              Sold out
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={() => setWishlisted((value) => !value)}
          aria-pressed={wishlisted}
          aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
          className={`absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center bg-ivory/90 backdrop-blur-sm transition-colors ${
            wishlisted ? "text-burgundy" : "text-ink/60 hover:text-burgundy"
          }`}
        >
          <Heart
            size={17}
            strokeWidth={1.5}
            fill={wishlisted ? "currentColor" : "none"}
          />
        </button>
      </div>

      {/* Details */}
      <div className="pb-4 lg:py-2">
        <p className="text-[10px] uppercase tracking-[0.24em] text-clay">
          {categoryLabel[product.category] ?? product.category}
        </p>

        <h1 className="mt-3 font-display text-4xl leading-[1.05] text-ink lg:text-5xl">
          {product.name}
        </h1>

        <p className="mt-4 text-lg text-ink">
          Rs {currency.format(product.price)}
        </p>

        <p className="mt-6 max-w-md text-sm leading-relaxed text-clay">
          {product.description}
        </p>

        {/* Colour */}
        {product.colors.length > 0 && (
          <div className="mt-8">
            <div className="flex items-baseline justify-between">
              <p className="text-[10px] uppercase tracking-[0.2em] text-clay">
                Colour
              </p>
              <p className="text-xs text-ink">
                {color || product.colors[0]}
              </p>
            </div>
            <div className="mt-3 flex flex-wrap gap-2.5">
              {product.colors.map((option) => {
                const selected = (color || product.colors[0]) === option;
                return (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setColor(option)}
                    aria-label={option}
                    aria-pressed={selected}
                    className={`h-8 w-8 rounded-full border transition-all ${
                      selected
                        ? "border-burgundy ring-1 ring-burgundy ring-offset-2 ring-offset-ivory"
                        : "border-line hover:border-clay"
                    }`}
                    style={{ backgroundColor: swatches[option] ?? "#C9B8A6" }}
                  />
                );
              })}
            </div>
          </div>
        )}

        {/* Size */}
        {product.sizes.length > 1 && (
          <div className="mt-8">
            <div className="flex items-baseline justify-between">
              <p className="text-[10px] uppercase tracking-[0.2em] text-clay">
                Size
              </p>
              <button
                type="button"
                className="link-underline text-[10px] uppercase tracking-[0.18em] text-clay"
              >
                Size guide
              </button>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {product.sizes.map((option) => (
                <button
                  key={option}
                  type="button"
                  disabled={soldOut}
                  onClick={() => {
                    setSize(option);
                    setSizeError(false);
                  }}
                  aria-pressed={size === option}
                  className={`min-w-12 border px-4 py-2.5 text-[11px] uppercase tracking-[0.14em] transition-colors ${
                    size === option
                      ? "border-burgundy bg-burgundy text-ivory"
                      : "border-line text-ink hover:border-burgundy"
                  } ${soldOut ? "cursor-not-allowed opacity-40" : ""}`}
                >
                  {option}
                </button>
              ))}
            </div>
            {sizeError && (
              <p className="mt-2 text-xs text-burgundy">
                Please choose a size first.
              </p>
            )}
          </div>
        )}

        {/* Quantity */}
        <div className="mt-8 flex items-center justify-between border-y border-line py-4">
          <span className="text-[10px] uppercase tracking-[0.2em] text-clay">
            Quantity
          </span>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setQuantity((value) => Math.max(1, value - 1))}
              disabled={soldOut}
              aria-label="Decrease quantity"
              className="flex h-8 w-8 items-center justify-center border border-line text-ink transition-colors hover:border-burgundy disabled:opacity-40"
            >
              <Minus size={14} strokeWidth={1.5} />
            </button>
            <span className="w-6 text-center text-sm tabular-nums">{quantity}</span>
            <button
              type="button"
              onClick={() => setQuantity((value) => value + 1)}
              disabled={soldOut}
              aria-label="Increase quantity"
              className="flex h-8 w-8 items-center justify-center border border-line text-ink transition-colors hover:border-burgundy disabled:opacity-40"
            >
              <Plus size={14} strokeWidth={1.5} />
            </button>
          </div>
        </div>

        {/* Actions */}
        <div className="mt-6 space-y-3">
          <button
            type="button"
            onClick={handleAdd}
            disabled={soldOut}
            className={`flex w-full items-center justify-center gap-3 px-8 py-4 text-[11px] uppercase tracking-[0.22em] transition-colors ${
              soldOut
                ? "cursor-not-allowed border border-line text-clay"
                : added
                  ? "bg-burgundy-deep text-ivory"
                  : "bg-burgundy text-ivory hover:bg-burgundy-deep"
            }`}
          >
            {soldOut ? (
              "Notify me when available"
            ) : added ? (
              <>
                <Check size={15} strokeWidth={2} />
                Added to bag
              </>
            ) : (
              <>
                <ShoppingBag size={15} strokeWidth={1.5} />
                Add to bag — Rs {currency.format(product.price * quantity)}
              </>
            )}
          </button>

          <a
            href="#"
            className="flex w-full items-center justify-center gap-3 border border-line px-8 py-4 text-[11px] uppercase tracking-[0.22em] text-ink transition-colors hover:border-burgundy hover:text-burgundy"
          >
            Order on WhatsApp
          </a>
        </div>

        {/* Accordions */}
        <div className="mt-10 divide-y divide-line border-y border-line">
          <details className="group py-4">
            <summary className="flex cursor-pointer list-none items-center justify-between text-[11px] uppercase tracking-[0.2em] text-ink">
              Fabric & care
              <Plus
                size={14}
                strokeWidth={1.5}
                className="text-clay transition-transform group-open:rotate-45"
              />
            </summary>
            <div className="pt-3 text-sm leading-relaxed text-clay">
              <p>{product.fabric}. Dry clean or gentle hand wash in cold water.</p>
              <p className="mt-2">
                Press on low heat. Store folded away from direct sunlight.
              </p>
            </div>
          </details>

          <details className="group py-4">
            <summary className="flex cursor-pointer list-none items-center justify-between text-[11px] uppercase tracking-[0.2em] text-ink">
              Delivery & exchanges
              <Plus
                size={14}
                strokeWidth={1.5}
                className="text-clay transition-transform group-open:rotate-45"
              />
            </summary>
            <div className="pt-3 text-sm leading-relaxed text-clay">
              <p>
                Dispatched from Lahore within 24 hours. Delivery in 2–4 working
                days nationwide.
              </p>
              <p className="mt-2">
                Exchanges accepted within 7 days on unworn pieces with tags
                attached.
              </p>
            </div>
          </details>
        </div>

        {/* Assurances */}
        <ul className="mt-8 space-y-3">
          {assurances.map((item) => (
            <li
              key={item.label}
              className="flex items-center gap-3 text-xs text-clay"
            >
              <item.icon size={15} strokeWidth={1.5} className="text-gold" />
              {item.label}
            </li>
          ))}
        </ul>

        <Link
          href="/product"
          className="link-underline mt-8 inline-block text-[10px] uppercase tracking-[0.18em] text-clay"
        >
          ← Back to collection
        </Link>
      </div>
    </div>
  );
}
