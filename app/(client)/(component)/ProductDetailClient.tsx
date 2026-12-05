"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Check,
  Heart,
  Minus,
  Plus,
  RotateCcw,
  Ruler,
  ShieldCheck,
  ShoppingBag,
  Truck,
  X,
} from "lucide-react";
import type { StoreProduct, StoreVariant } from "@/app/lib/products";
import { useCart } from "../context/CartContext";
import { categoryLabel, formatPrice } from "@/app/lib/format";

const assurances = [
  { icon: Truck, label: "Nationwide delivery" },
  { icon: RotateCcw, label: "Exchanges for incorrect/faulty items only" },
  { icon: ShieldCheck, label: "Secure checkout" },
];

const FALLBACK_SWATCH = "#C9B8A6";

function matchVariant(
  variants: StoreVariant[],
  size?: string,
  color?: string,
): StoreVariant | undefined {
  return variants.find(
    (variant) =>
      (!size || variant.size === size) &&
      (color ? variant.color === color : true),
  );
}

export default function ProductDetailClient({
  product,
  sizeChartImage = null,
  instagramHandle = "@samyraofficial._",
  instagramUrl = "https://instagram.com/samyraofficial._",
}: {
  product: StoreProduct;
  sizeChartImage?: string | null;
  instagramHandle?: string;
  instagramUrl?: string;
}) {
  const { addItem } = useCart();

  const sizes = product.sizes;
  const colors = product.colors;

  const [size, setSize] = useState(sizes.length === 1 ? sizes[0] : "");
  const [color, setColor] = useState(colors.length > 0 ? colors[0].name : "");
  const [quantity, setQuantity] = useState(1);
  const [wishlisted, setWishlisted] = useState(false);
  const [added, setAdded] = useState(false);
  const [sizeError, setSizeError] = useState(false);
  const [activeImage, setActiveImage] = useState(0);
  const [sizeChartOpen, setSizeChartOpen] = useState(false);

  const selectedColor = colors.find((option) => option.name === color);

  const gallery = useMemo(() => {
    const colorImages = selectedColor?.images?.filter(Boolean) ?? [];
    if (colorImages.length > 0) return colorImages;
    if (product.images.length > 0) return product.images;
    if (product.image) return [product.image];
    return [];
  }, [selectedColor, product.images, product.image]);

  const image = gallery[Math.min(activeImage, gallery.length - 1)] ?? product.image;

  const variant = matchVariant(product.variants, size || undefined, color || undefined);
  const stock = variant?.stock ?? 0;
  const price = variant?.price ?? product.price;

  const maxQuantity = Math.max(0, stock);
  const clampedQuantity = maxQuantity === 0 ? 0 : Math.min(quantity, maxQuantity);

  const sizeStock = (option: string) => {
    const match = matchVariant(product.variants, option, color || undefined);
    return match?.stock ?? 0;
  };

  const selectColor = (name: string) => {
    setColor(name);
    setActiveImage(0);
    setQuantity(1);
  };

  const selectSize = (option: string) => {
    setSize(option);
    setSizeError(false);
    setQuantity(1);
  };

  const handleAdd = () => {
    if (sizes.length > 0 && size === "") {
      setSizeError(true);
      return;
    }
    if (!variant || stock <= 0) return;

    setSizeError(false);
    addItem({
      productId: product.id,
      name: product.name,
      image: selectedColor?.images?.[0] ?? product.image,
      price,
      size: size || undefined,
      color: color || undefined,
      maxStock: stock,
      quantity: Math.max(1, clampedQuantity),
    });
    setAdded(true);
    window.setTimeout(() => setAdded(false), 2200);
  };

  return (
    <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
      {/* Gallery */}
      <div className="lg:sticky lg:top-28 lg:self-start">
        <div className="relative aspect-[2/3] overflow-hidden bg-blush">
          {image && (
            <Image
              src={image}
              alt={product.name}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover object-top"
            />
          )}

          <div className="absolute left-4 top-4 flex flex-col items-start gap-2">
            {product.isNew && (
              <span className="bg-ivory/95 px-2.5 py-1 text-[9px] uppercase tracking-[0.18em] text-burgundy">
                New
              </span>
            )}
            {(stock <= 0 || product.totalStock <= 0) && (
              <span className="bg-ink/85 px-2.5 py-1 text-[9px] uppercase tracking-[0.18em] text-ivory">
                Out of stock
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

        {gallery.length > 1 && (
          <div className="mt-3 grid grid-cols-4 gap-3">
            {gallery.map((src, index) => (
              <button
                key={`${src}-${index}`}
                type="button"
                onClick={() => setActiveImage(index)}
                aria-label={`View image ${index + 1}`}
                aria-pressed={activeImage === index}
                className={`relative aspect-[2/3] overflow-hidden border bg-blush transition-colors ${
                  activeImage === index ? "border-burgundy" : "border-line hover:border-clay"
                }`}
              >
                <Image src={src} alt="" fill sizes="120px" className="object-cover object-top" />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Details */}
      <div className="pb-4 lg:py-2">
        <p className="text-[10px] uppercase tracking-[0.24em] text-clay">
          {categoryLabel(product.category)}
        </p>

        <h1 className="mt-3 font-display text-4xl leading-[1.05] text-ink lg:text-5xl">
          {product.name}
        </h1>

        <p className="mt-4 text-lg text-ink">{formatPrice(price)}</p>

        <p className="mt-6 max-w-md text-sm leading-relaxed text-clay">
          {product.description}
        </p>

        {/* Colour */}
        {colors.length > 0 && (
          <div className="mt-8">
            <div className="flex items-baseline justify-between">
              <p className="text-[10px] uppercase tracking-[0.2em] text-clay">Colour</p>
              <p className="text-xs text-ink">{color}</p>
            </div>
            <div className="mt-3 flex flex-wrap gap-2.5">
              {colors.map((option) => {
                const selected = color === option.name;
                const unavailable =
                  product.variants.length > 0 &&
                  product.variants
                    .filter((item) => item.color === option.name)
                    .every((item) => item.stock <= 0);
                return (
                  <button
                    key={option.name}
                    type="button"
                    onClick={() => selectColor(option.name)}
                    aria-label={option.name}
                    aria-pressed={selected}
                    title={option.name}
                    className={`relative h-8 w-8 rounded-full border transition-all ${
                      selected
                        ? "border-burgundy ring-1 ring-burgundy ring-offset-2 ring-offset-ivory"
                        : "border-line hover:border-clay"
                    } ${unavailable ? "opacity-40" : ""}`}
                    style={{ backgroundColor: option.hex ?? FALLBACK_SWATCH }}
                  />
                );
              })}
            </div>
          </div>
        )}

        {/* Size */}
        {sizes.length >= 1 && !(sizes.length === 1 && sizes[0] === "One Size") && (
          <div className="mt-8">
            <div className="flex items-baseline justify-between">
              <p className="text-[10px] uppercase tracking-[0.2em] text-clay">Size</p>
              {sizeChartImage && (
                <button
                  type="button"
                  onClick={() => setSizeChartOpen(true)}
                  className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.18em] text-burgundy underline underline-offset-4 transition-opacity hover:opacity-75"
                >
                  <Ruler size={12} strokeWidth={1.5} />
                  Size guide
                </button>
              )}
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {sizes.map((option) => {
                const optionStock = sizeStock(option);
                const unavailable = product.variants.length > 0 && optionStock <= 0;
                return (
                  <button
                    key={option}
                    type="button"
                    disabled={unavailable}
                    onClick={() => selectSize(option)}
                    aria-pressed={size === option}
                    className={`min-w-12 border px-4 py-2.5 text-[11px] uppercase tracking-[0.14em] transition-colors ${
                      size === option
                        ? "border-burgundy bg-burgundy text-ivory"
                        : "border-line text-ink hover:border-burgundy"
                    } ${unavailable ? "cursor-not-allowed opacity-40 line-through" : ""}`}
                  >
                    {option}
                  </button>
                );
              })}
            </div>
            {sizeError && (
              <p className="mt-2 text-xs text-burgundy">Please choose a size first.</p>
            )}
          </div>
        )}

        {/* Stock hint */}
        {variant && stock > 0 && stock <= 3 && (
          <p className="mt-5 text-[11px] uppercase tracking-[0.16em] text-burgundy">
            Only {stock} left in this selection
          </p>
        )}
        {stock <= 0 && (variant || product.totalStock <= 0) && (
          <p className="mt-5 text-[11px] uppercase tracking-[0.16em] text-burgundy">
            Out of stock
          </p>
        )}

        {/* Quantity */}
        <div className="mt-8 flex items-center justify-between border-y border-line py-4">
          <span className="text-[10px] uppercase tracking-[0.2em] text-clay">Quantity</span>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setQuantity((value) => Math.max(1, value - 1))}
              disabled={stock <= 0 || clampedQuantity <= 1}
              aria-label="Decrease quantity"
              className="flex h-8 w-8 items-center justify-center border border-line text-ink transition-colors hover:border-burgundy disabled:opacity-40"
            >
              <Minus size={14} strokeWidth={1.5} />
            </button>
            <span className="w-6 text-center text-sm tabular-nums">
              {stock <= 0 ? 0 : clampedQuantity}
            </span>
            <button
              type="button"
              onClick={() => setQuantity((value) => Math.min(maxQuantity, value + 1))}
              disabled={stock <= 0 || clampedQuantity >= maxQuantity}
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
            disabled={stock <= 0 || !variant}
            className={`flex w-full items-center justify-center gap-3 px-8 py-4 text-[11px] uppercase tracking-[0.22em] transition-colors ${
              stock <= 0 || !variant
                ? "cursor-not-allowed border border-line text-clay"
                : added
                  ? "bg-burgundy-deep text-ivory"
                  : "bg-burgundy text-ivory hover:bg-burgundy-deep"
            }`}
          >
            {stock <= 0 ? (
              "Out of stock"
            ) : added ? (
              <>
                <Check size={15} strokeWidth={2} />
                Added to bag
              </>
            ) : (
              <>
                <ShoppingBag size={15} strokeWidth={1.5} />
                Add to bag — {formatPrice(price * Math.max(1, clampedQuantity))}
              </>
            )}
          </button>

          <a
            href={instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex w-full items-center justify-center gap-3 border border-burgundy/40 px-8 py-4 text-[11px] uppercase tracking-[0.22em] text-burgundy transition-colors hover:border-burgundy hover:bg-burgundy/5"
          >
            Order on Instagram ({instagramHandle})
          </a>

          <Link
            href="/contact"
            className="flex w-full items-center justify-center gap-3 border border-line px-8 py-3.5 text-[11px] uppercase tracking-[0.22em] text-ink transition-colors hover:border-burgundy hover:text-burgundy"
          >
            Request custom order / Enquire
          </Link>
        </div>

        {/* Accordions */}
        <div className="mt-10 divide-y divide-line border-y border-line">
          <details className="group py-4" open>
            <summary className="flex cursor-pointer list-none items-center justify-between text-[11px] uppercase tracking-[0.2em] text-ink">
              Fabric &amp; care
              <Plus
                size={14}
                strokeWidth={1.5}
                className="text-clay transition-transform group-open:rotate-45"
              />
            </summary>
            <div className="pt-3 text-sm leading-relaxed text-clay">
              <p>{product.fabric ?? "Premium fabric, selected in small batches."}</p>
              <p className="mt-2">
                {product.care ?? "Gentle hand wash in cold water. Dry clean recommended."}
              </p>
            </div>
          </details>

          <details className="group py-4">
            <summary className="flex cursor-pointer list-none items-center justify-between text-[11px] uppercase tracking-[0.2em] text-ink">
              Delivery &amp; exchanges
              <Plus
                size={14}
                strokeWidth={1.5}
                className="text-clay transition-transform group-open:rotate-45"
              />
            </summary>
            <div className="pt-3 text-sm leading-relaxed text-clay">
              <p>
                Dispatched from Karachi within 24 hours. Delivery in 2–4 working days
                nationwide.
              </p>
              <p className="mt-2">
                Any product bought from Samyra&apos;s online store can be exchanged
                from the &lsquo;Online Store ONLY&rsquo;, provided it is unused and
                still has the label and tag in their original state. We do not
                offer exchanges unless we deliver the incorrect order or the
                product is faulty. This policy is applicable to local orders.
              </p>
            </div>
          </details>
        </div>

        {/* Assurances */}
        <ul className="mt-8 space-y-3">
          {assurances.map((item) => (
            <li key={item.label} className="flex items-center gap-3 text-xs text-clay">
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

      {sizeChartOpen && sizeChartImage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label="Size chart"
        >
          <button
            type="button"
            aria-label="Close size chart"
            onClick={() => setSizeChartOpen(false)}
            className="absolute inset-0 bg-ink/55 backdrop-blur-sm"
          />
          <div className="relative z-10 w-full max-w-2xl border border-line bg-ivory p-4 sm:p-6">
            <div className="flex items-center justify-between border-b border-line pb-3">
              <p className="font-display text-2xl text-ink">Size guide</p>
              <button
                type="button"
                onClick={() => setSizeChartOpen(false)}
                aria-label="Close size chart"
                className="flex h-8 w-8 items-center justify-center text-clay transition-colors hover:text-burgundy"
              >
                <X size={18} strokeWidth={1.5} />
              </button>
            </div>
            <div className="relative mt-4 max-h-[75vh] overflow-auto bg-paper">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={sizeChartImage}
                alt="Samyra size chart"
                className="mx-auto h-auto max-h-[70vh] w-full object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
