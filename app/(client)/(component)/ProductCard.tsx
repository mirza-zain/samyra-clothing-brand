"use client";

import Image from "next/image";
import Link from "next/link";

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
    <article className="group flex flex-col">
      <Link
        href={`/product/${id}`}
        aria-label={`View ${name}`}
        className="relative aspect-[3/4] overflow-hidden bg-burgundy/10"
      >
        <Image
          src={image}
          alt={name}
          fill
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          className={`object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03] ${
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

      <div className="mt-3">
        <Link
          href={`/product/${id}`}
          className="block font-display text-lg leading-snug text-ink transition-colors hover:text-burgundy sm:text-xl"
        >
          {name}
        </Link>

        <div className="mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-clay">
          <span className="text-ink/85">
            Rs. {price > 0 ? currency.format(price) : "____"}
          </span>
          <span aria-hidden>·</span>
          <Link
            href={`/product/${id}`}
            className="underline decoration-clay/40 underline-offset-2 transition-colors hover:text-burgundy hover:decoration-burgundy"
          >
            {isSoldOut ? "View piece" : "Order on site"}
          </Link>
          <span aria-hidden>·</span>
          <a
            href="https://instagram.com/samyraofficial._"
            target="_blank"
            rel="noopener noreferrer"
            className="underline decoration-clay/40 underline-offset-2 transition-colors hover:text-burgundy hover:decoration-burgundy"
          >
            Instagram
          </a>
        </div>
      </div>
    </article>
  );
}
