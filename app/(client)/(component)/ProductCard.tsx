"use client";

import Image from "next/image";
import Link from "next/link";
import { ShoppingBag } from "lucide-react";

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

export default function ProductCard({
  id,
  name,
  price,
  image,
  isSoldOut = false,
  isNew = false,
}: ProductCardProps) {
  return (
    <article className="group flex h-full flex-col">
      <Link
        href={`/product/${id}`}
        aria-label={`View ${name}`}
        className="relative aspect-[2/3] overflow-hidden bg-burgundy/10"
      >
        <Image
          src={image}
          alt={name}
          fill
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          className={`object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.03] ${
            isSoldOut ? "opacity-80" : ""
          }`}
        />

        {(isNew || isSoldOut) && (
          <div className="absolute left-2.5 top-2.5 flex flex-col items-start gap-1">
            {isNew && (
              <span className="bg-ivory/95 px-2 py-0.5 text-[9px] uppercase tracking-[0.18em] text-burgundy">
                New
              </span>
            )}
            {isSoldOut && (
              <span className="bg-ink/85 px-2 py-0.5 text-[9px] uppercase tracking-[0.18em] text-ivory">
                Sold out
              </span>
            )}
          </div>
        )}
      </Link>

      <div className="mt-3 flex flex-1 flex-col">
        <Link
          href={`/product/${id}`}
          className="block font-display text-lg leading-snug text-ink transition-colors hover:text-burgundy sm:text-xl"
        >
          {name}
        </Link>

        <p className="mt-1 text-sm text-ink/85">
          Rs. {price > 0 ? currency.format(price) : "____"}
        </p>

        <div className="mt-auto pt-3.5">
          <Link
            href={`/product/${id}`}
            className={`inline-flex min-h-[44px] w-full items-center justify-center gap-2 px-3 py-3 text-[10px] font-medium uppercase tracking-[0.15em] transition-colors sm:px-5 sm:py-3.5 sm:text-xs sm:tracking-[0.18em] ${
              isSoldOut
                ? "border border-line bg-paper text-clay hover:border-burgundy hover:text-burgundy"
                : "bg-burgundy text-ivory hover:bg-burgundy-deep"
            }`}
          >
            {!isSoldOut && <ShoppingBag size={14} strokeWidth={1.5} className="shrink-0" />}
            <span className="truncate">
              {isSoldOut ? "View piece" : "View & add to bag"}
            </span>
          </Link>
        </div>
      </div>
    </article>
  );
}
