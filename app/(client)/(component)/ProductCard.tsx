"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Heart } from "lucide-react";

interface ProductCardProps {
  id: number | string;
  name: string;
  price: number;
  image: string;
  category?: string;
  isSoldOut?: boolean;
  isNew?: boolean;
}

const currency = new Intl.NumberFormat("en-PK", {
  maximumFractionDigits: 0,
});

const categoryLabel: Record<string, string> = {
  clothes: "Clothing",
  unstitched: "Unstitched",
  accessories: "Accessories",
};

export default function ProductCard({
  id,
  name,
  price,
  image,
  category,
  isSoldOut = false,
  isNew = false,
}: ProductCardProps) {
  const [wishlisted, setWishlisted] = useState(false);

  return (
    <article className="group relative">
      <div className="relative aspect-[4/3] overflow-hidden bg-blush">
        <Link
          href={`/product/${id}`}
          className="absolute inset-0 z-10"
          aria-label={`View ${name}`}
        >
          <Image
            src={image}
            alt={name}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className={`object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-[1.04] ${
              isSoldOut ? "opacity-90" : ""
            }`}
          />

          {/* Badges */}
          <div className="absolute left-3 top-3 flex flex-col items-start gap-1.5">
            {isNew && (
              <span className="bg-ivory/95 px-2 py-1 text-[9px] uppercase tracking-[0.18em] text-burgundy">
                New
              </span>
            )}
            {isSoldOut && (
              <span className="bg-ink/85 px-2 py-1 text-[9px] uppercase tracking-[0.18em] text-ivory">
                Sold out
              </span>
            )}
          </div>

          {/* Hover action */}
          <div className="absolute inset-x-3 bottom-3 translate-y-2 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
            <span className="block bg-paper/95 py-3 text-center text-[10px] uppercase tracking-[0.22em] text-ink backdrop-blur-sm">
              {isSoldOut ? "Notify me" : "View piece"}
            </span>
          </div>
        </Link>

        <button
          type="button"
          onClick={() => setWishlisted((value) => !value)}
          aria-label={wishlisted ? `Remove ${name} from wishlist` : `Add ${name} to wishlist`}
          aria-pressed={wishlisted}
          className={`absolute right-3 top-3 z-20 flex h-9 w-9 items-center justify-center bg-ivory/85 backdrop-blur-sm transition-colors duration-200 ${
            wishlisted ? "text-burgundy" : "text-ink/60 hover:text-burgundy"
          }`}
        >
          <Heart
            size={16}
            strokeWidth={1.5}
            fill={wishlisted ? "currentColor" : "none"}
          />
        </button>
      </div>

      <div className="mt-4 flex items-start justify-between gap-4">
        <div className="min-w-0">
          {category && (
            <p className="text-[10px] uppercase tracking-[0.2em] text-clay">
              {categoryLabel[category] ?? category}
            </p>
          )}
          <Link
            href={`/product/${id}`}
            className="mt-1 block truncate font-display text-lg leading-tight text-ink transition-colors duration-200 hover:text-burgundy"
          >
            {name}
          </Link>
        </div>
        <p className="mt-1 whitespace-nowrap text-[13px] text-ink">
          Rs {currency.format(price)}
        </p>
      </div>
    </article>
  );
}
