"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Loader2, Plus, Save, Trash2, X } from "lucide-react";
import type { ProductColor } from "@/app/db/schema";
import type { StoreProduct } from "@/app/lib/products";
import { formatPrice } from "@/app/lib/format";
import ImageUploader from "./ImageUploader";

const COMMON_SIZES = ["XS", "S", "M", "L", "XL", "XXL", "One Size"];

const CATEGORIES = [
  { value: "clothes", label: "Clothing" },
  { value: "unstitched", label: "Unstitched" },
  { value: "accessories", label: "Accessories" },
];

const inputClass =
  "w-full border border-line bg-ivory px-3 py-2.5 text-sm text-ink placeholder:text-clay/50 transition-colors focus:border-burgundy focus:outline-none";

const labelClass = "text-[10px] uppercase tracking-[0.18em] text-clay";

type VariantDraft = {
  size: string;
  color?: string;
  stock: number;
  price?: number;
};

function variantKey(size: string, color?: string) {
  return `${size}::${color ?? ""}`;
}

function buildVariants(
  sizes: string[],
  colors: { name: string }[],
  current: VariantDraft[],
): VariantDraft[] {
  const existing = new Map(
    current.map((variant) => [variantKey(variant.size, variant.color), variant]),
  );
  const next: VariantDraft[] = [];

  for (const size of sizes) {
    if (colors.length === 0) {
      next.push(existing.get(variantKey(size)) ?? { size, stock: 0 });
      continue;
    }
    for (const color of colors) {
      const name = color.name.trim();
      if (!name) continue;
      next.push(
        existing.get(variantKey(size, name)) ?? { size, color: name, stock: 0 },
      );
    }
  }

  return next;
}

export default function ProductForm({ product }: { product?: StoreProduct }) {
  const router = useRouter();

  const [name, setName] = useState(product?.name ?? "");
  const [description, setDescription] = useState(product?.description ?? "");
  const [category, setCategory] = useState(product?.category ?? "clothes");
  const [basePrice, setBasePrice] = useState(String(product?.price ?? ""));
  const [fabric, setFabric] = useState(product?.fabric ?? "");
  const [care, setCare] = useState(product?.care ?? "");
  const [isNew, setIsNew] = useState(product?.isNew ?? false);
  const [isActive, setIsActive] = useState(product?.isActive ?? true);

  const [images, setImages] = useState<string[]>(product?.images ?? []);
  const [colors, setColors] = useState<ProductColor[]>(
    product?.colors?.length ? product.colors : [],
  );
  const [sizes, setSizes] = useState<string[]>(
    product?.sizes?.length ? product.sizes : ["XS", "S", "M", "L", "XL"],
  );
  const [variants, setVariants] = useState<VariantDraft[]>(
    product?.variants?.length
      ? product.variants.map((variant) => ({
          size: variant.size,
          ...(variant.color ? { color: variant.color } : {}),
          stock: variant.stock,
          ...(variant.price ? { price: variant.price } : {}),
        }))
      : buildVariants(
          product?.sizes?.length ? product.sizes : ["XS", "S", "M", "L", "XL"],
          product?.colors ?? [],
          [],
        ),
  );

  const [customSize, setCustomSize] = useState("");
  const [bulkStock, setBulkStock] = useState("10");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const applyBulkStock = () => {
    const qty = Math.max(0, Math.floor(Number(bulkStock) || 0));
    setVariants((current) => current.map((variant) => ({ ...variant, stock: qty })));
  };

  const applySizes = (nextSizes: string[]) => {
    setSizes(nextSizes);
    setVariants((current) => buildVariants(nextSizes, colors, current));
  };

  const toggleSize = (size: string) => {
    if (sizes.includes(size)) {
      applySizes(sizes.filter((entry) => entry !== size));
    } else {
      applySizes([...sizes, size]);
    }
  };

  const addCustomSize = () => {
    const value = customSize.trim();
    if (!value || sizes.includes(value)) return;
    applySizes([...sizes, value]);
    setCustomSize("");
  };

  const addColor = () => {
    const next = [
      ...colors,
      { name: `Colour ${colors.length + 1}`, hex: "#C9B8A6", images: [] },
    ];
    setColors(next);
    setVariants((current) => buildVariants(sizes, next, current));
  };

  const renameColor = (index: number, nextName: string) => {
    const previous = colors[index]?.name ?? "";
    const next = colors.map((color, position) =>
      position === index ? { ...color, name: nextName } : color,
    );
    setColors(next);
    setVariants((current) =>
      current.map((variant) =>
        previous && variant.color === previous
          ? { ...variant, color: nextName || undefined }
          : variant,
      ),
    );
  };

  const updateColor = (index: number, patch: Partial<ProductColor>) => {
    setColors((current) =>
      current.map((color, position) =>
        position === index ? { ...color, ...patch } : color,
      ),
    );
  };

  const updateColorImages = (
    index: number,
    next: string[] | ((current: string[]) => string[]),
  ) => {
    setColors((current) =>
      current.map((color, position) => {
        if (position !== index) return color;
        const currentImages = color.images ?? [];
        return {
          ...color,
          images:
            typeof next === "function" ? next(currentImages) : next,
        };
      }),
    );
  };

  const removeColor = (index: number) => {
    const removed = colors[index];
    if (!removed) return;

    const isOnlyColor = colors.length === 1;
    const message = isOnlyColor
      ? `Remove ${removed.name}? Its images will be removed, but stock and prices will be kept by size.`
      : `Remove ${removed.name}? Its images and stock/price entries for this colour will be removed.`;
    if (!window.confirm(message)) return;

    const next = colors.filter((_, position) => position !== index);
    setColors(next);
    setVariants((current) =>
      next.length === 0
        ? buildVariants(
            sizes,
            [],
            current
              .filter((variant) => variant.color === removed.name)
              .map(({ size, stock, price }) => ({
                size,
                stock,
                ...(price !== undefined ? { price } : {}),
              })),
          )
        : current.filter((variant) => variant.color !== removed.name),
    );
  };

  const setVariant = (
    size: string,
    color: string | undefined,
    patch: Partial<VariantDraft>,
  ) => {
    setVariants((current) =>
      current.map((variant) =>
        variant.size === size && (variant.color ?? "") === (color ?? "")
          ? { ...variant, ...patch }
          : variant,
      ),
    );
  };

  const totalStock = variants.reduce((total, variant) => total + (variant.stock || 0), 0);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");

    const cleanPrice = Number(basePrice);
    if (!name.trim()) return setError("Add a product name.");
    if (!description.trim()) return setError("Add a description.");
    if (!Number.isFinite(cleanPrice) || cleanPrice < 0) {
      return setError("Enter a valid base price.");
    }
    if (images.length === 0) return setError("Add at least one product image.");
    if (sizes.length === 0) return setError("Add at least one size.");
    if (colors.some((color) => !color.name.trim())) {
      return setError("Every colour needs a name.");
    }
    if (variants.length === 0) {
      return setError("Add stock for at least one size.");
    }

    setSaving(true);
    try {
      const response = await fetch(
        product ? `/api/admin/products/${product.id}` : "/api/admin/products",
        {
          method: product ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name,
            description,
            category,
            basePrice: cleanPrice,
            images,
            colors: colors.map((color) => ({
              name: color.name.trim(),
              hex: color.hex,
              images: color.images ?? [],
            })),
            availableSizes: sizes,
            variants: variants.map((variant) => ({
              size: variant.size,
              ...(variant.color ? { color: variant.color } : {}),
              stock: Math.max(0, Math.floor(variant.stock || 0)),
              ...(variant.price ? { price: variant.price } : {}),
            })),
            fabric,
            care,
            isNew,
            isActive,
          }),
        },
      );

      const data = await response.json().catch(() => null);
      if (!response.ok) {
        setError(data?.error ?? "Could not save this product.");
        return;
      }

      router.push("/admin/products");
      router.refresh();
    } catch {
      setError("Could not save this product. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    if (!product) return;
    if (!window.confirm(`Delete “${product.name}”? This cannot be undone.`)) return;

    setDeleting(true);
    setError("");
    try {
      const response = await fetch(`/api/admin/products/${product.id}`, {
        method: "DELETE",
      });
      const data = await response.json().catch(() => null);
      if (!response.ok) {
        setError(data?.error ?? "Could not delete this product.");
        return;
      }
      router.push("/admin/products");
      router.refresh();
    } catch {
      setError("Could not delete this product.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-8">
      <div className="flex flex-col gap-4 border-b border-line pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Link
            href="/admin/products"
            className="inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.18em] text-clay transition-colors hover:text-burgundy"
          >
            <ArrowLeft size={13} strokeWidth={1.5} />
            Products
          </Link>
          <h1 className="mt-3 font-sans font-semibold text-3xl leading-none tracking-tight text-ink lg:text-4xl">
            {product ? "Edit piece" : "New piece"}
          </h1>
          {product && (
            <p className="mt-2 text-xs text-clay">
              Product #{product.id} · {totalStock} in stock
            </p>
          )}
        </div>
        <div className="flex items-center gap-3">
          {product && (
            <button
              type="button"
              onClick={() => void remove()}
              disabled={deleting}
              className="inline-flex items-center gap-2 border border-line px-4 py-2.5 text-[10px] uppercase tracking-[0.16em] text-clay transition-colors hover:border-burgundy hover:text-burgundy disabled:opacity-50"
            >
              {deleting ? <Loader2 size={13} className="animate-spin" /> : <Trash2 size={13} strokeWidth={1.5} />}
              Delete
            </button>
          )}
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 bg-burgundy px-5 py-2.5 text-[10px] uppercase tracking-[0.18em] text-ivory transition-colors hover:bg-burgundy-deep disabled:opacity-50"
          >
            {saving ? <Loader2 size={13} className="animate-spin" /> : <Save size={13} strokeWidth={1.5} />}
            {saving ? "Saving…" : "Save piece"}
          </button>
        </div>
      </div>

      {error && (
        <p className="border border-burgundy/20 bg-burgundy/5 px-4 py-3 text-sm text-burgundy">
          {error}
        </p>
      )}

      <div className="grid gap-8 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <section className="border border-line bg-ivory p-5">
            <h2 className="font-sans font-medium text-xl text-ink">Details</h2>
            <div className="mt-4 space-y-4">
              <label className="block">
                <span className={labelClass}>Name</span>
                <input
                  required
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  className={`mt-1.5 ${inputClass}`}
                  placeholder="Sage Bloom Lawn Suit"
                />
              </label>

              <label className="block">
                <span className={labelClass}>Description</span>
                <textarea
                  required
                  rows={5}
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  className={`mt-1.5 resize-y ${inputClass}`}
                  placeholder="Fabric, cut, styling notes…"
                />
              </label>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className={labelClass}>Category</span>
                  <select
                    value={category}
                    onChange={(event) => setCategory(event.target.value)}
                    className={`mt-1.5 ${inputClass}`}
                  >
                    {CATEGORIES.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block">
                  <span className={labelClass}>Base price (Rs)</span>
                  <input
                    required
                    type="number"
                    min={0}
                    step={1}
                    value={basePrice}
                    onChange={(event) => setBasePrice(event.target.value)}
                    className={`mt-1.5 ${inputClass}`}
                    placeholder="12500"
                  />
                </label>
              </div>

              <details
                className="border-t border-line pt-4"
                open={Boolean(fabric || care)}
              >
                <summary className="cursor-pointer text-xs font-medium text-burgundy">
                  + Optional: Fabric &amp; care instructions
                </summary>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <label className="block">
                    <span className={labelClass}>Fabric</span>
                    <input
                      value={fabric}
                      onChange={(event) => setFabric(event.target.value)}
                      className={`mt-1.5 ${inputClass}`}
                      placeholder="Pure lawn"
                    />
                  </label>
                  <label className="block">
                    <span className={labelClass}>Care</span>
                    <input
                      value={care}
                      onChange={(event) => setCare(event.target.value)}
                      className={`mt-1.5 ${inputClass}`}
                      placeholder="Dry clean recommended"
                    />
                  </label>
                </div>
              </details>

              <div className="flex flex-wrap gap-6 border-t border-line pt-4">
                <label className="flex items-center gap-2 text-xs text-ink">
                  <input
                    type="checkbox"
                    checked={isNew}
                    onChange={(event) => setIsNew(event.target.checked)}
                    className="h-4 w-4 accent-burgundy"
                  />
                  Mark as new arrival
                </label>
                <label className="flex items-center gap-2 text-xs text-ink">
                  <input
                    type="checkbox"
                    checked={isActive}
                    onChange={(event) => setIsActive(event.target.checked)}
                    className="h-4 w-4 accent-burgundy"
                  />
                  Visible in store
                </label>
              </div>
            </div>
          </section>

          <section className="border border-line bg-ivory p-5">
            <h2 className="font-sans font-medium text-xl text-ink">Product images</h2>
            <p className="mt-1 text-xs text-clay">
              The first image is used on collection cards.
            </p>
            <div className="mt-4">
              <ImageUploader value={images} onChange={setImages} max={8} />
            </div>
          </section>

          <details
            className="border border-line bg-ivory p-5"
            open={colors.length > 0}
          >
            <summary className="cursor-pointer font-sans text-base font-medium text-ink">
              Optional: Multiple colours ({colors.length})
            </summary>
            <div className="mt-4 flex items-center justify-between gap-4 border-t border-line pt-4">
              <p className="text-xs text-clay">
                Only add colours if this piece comes in more than one shade.
              </p>
              <button
                type="button"
                onClick={addColor}
                className="inline-flex shrink-0 items-center gap-1.5 border border-line px-3 py-2 text-[10px] uppercase tracking-[0.14em] text-ink transition-colors hover:border-burgundy hover:text-burgundy"
              >
                <Plus size={12} strokeWidth={1.5} />
                Add colour
              </button>
            </div>

            {colors.length === 0 ? (
              <p className="mt-4 border border-dashed border-line px-4 py-5 text-xs text-clay">
                This piece has no colour options.
              </p>
            ) : (
              <div className="mt-4 space-y-4">
                {colors.map((color, index) => (
                  <div key={index} className="border border-line bg-paper p-4">
                    <div className="flex items-start gap-3">
                      <input
                        type="color"
                        value={color.hex ?? "#C9B8A6"}
                        onChange={(event) =>
                          updateColor(index, { hex: event.target.value })
                        }
                        aria-label="Colour swatch"
                        className="mt-1 h-9 w-9 shrink-0 cursor-pointer border border-line bg-transparent p-0.5"
                      />
                      <div className="grid flex-1 gap-3 sm:grid-cols-2">
                        <label className="block">
                          <span className={labelClass}>Name</span>
                          <input
                            value={color.name}
                            onChange={(event) => renameColor(index, event.target.value)}
                            className={`mt-1 ${inputClass}`}
                            placeholder="Burgundy"
                          />
                        </label>
                        <label className="block">
                          <span className={labelClass}>Hex</span>
                          <input
                            value={color.hex ?? ""}
                            onChange={(event) =>
                              updateColor(index, { hex: event.target.value })
                            }
                            className={`mt-1 ${inputClass}`}
                            placeholder="#661013"
                          />
                        </label>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeColor(index)}
                        aria-label={`Remove ${color.name || "colour"}`}
                        className="mt-1 flex h-8 w-8 items-center justify-center border border-line text-clay transition-colors hover:border-burgundy hover:text-burgundy"
                      >
                        <X size={14} strokeWidth={1.5} />
                      </button>
                    </div>

                    <div className="mt-4">
                      <ImageUploader
                        label="Colour images"
                        value={color.images ?? []}
                        onChange={(next) => updateColorImages(index, next)}
                        max={4}
                        hint="Shown on the product page when this colour is selected."
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </details>
        </div>

        <div className="space-y-6 lg:col-span-5">
          <section className="border border-line bg-ivory p-5">
            <h2 className="font-sans font-medium text-xl text-ink">Sizes</h2>
            <p className="mt-1 text-xs text-clay">
              Add the sizes this piece is made in.
            </p>

            <div className="mt-4 flex flex-wrap gap-2">
              {COMMON_SIZES.map((size) => {
                const active = sizes.includes(size);
                return (
                  <button
                    key={size}
                    type="button"
                    onClick={() => toggleSize(size)}
                    className={`border px-3 py-2 text-[11px] uppercase tracking-[0.12em] transition-colors ${
                      active
                        ? "border-burgundy bg-burgundy text-ivory"
                        : "border-line text-ink hover:border-burgundy"
                    }`}
                  >
                    {size}
                  </button>
                );
              })}
            </div>

            <div className="mt-4 flex items-center gap-2">
              <input
                value={customSize}
                onChange={(event) => setCustomSize(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.preventDefault();
                    addCustomSize();
                  }
                }}
                placeholder="Custom size"
                className="w-full border-b border-line bg-transparent py-2 text-sm text-ink placeholder:text-clay/60 focus:border-burgundy focus:outline-none"
              />
              <button
                type="button"
                onClick={addCustomSize}
                disabled={!customSize.trim()}
                className="shrink-0 border border-line px-3 py-2 text-[10px] uppercase tracking-[0.14em] text-ink transition-colors hover:border-burgundy hover:text-burgundy disabled:opacity-40"
              >
                Add
              </button>
            </div>

            {sizes.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-clay">
                {sizes.map((size) => (
                  <span key={size} className="border-b border-line py-1">
                    {size}
                  </span>
                ))}
              </div>
            )}
          </section>

          <section className="border border-line bg-ivory p-5">
            <div className="flex items-baseline justify-between gap-3">
              <h2 className="font-sans font-medium text-xl text-ink">Stock</h2>
              <span className="text-[10px] uppercase tracking-[0.14em] text-clay">
                {totalStock} total
              </span>
            </div>
            <p className="mt-1 text-xs text-clay">
              Set how many pieces you have in each size.
            </p>

            {variants.length > 0 && (
              <div className="mt-4 flex items-center gap-2 border border-line bg-paper p-2.5">
                <span className="text-[11px] text-clay">Quick fill all:</span>
                <input
                  type="number"
                  min={0}
                  step={1}
                  value={bulkStock}
                  onChange={(event) => setBulkStock(event.target.value)}
                  className="w-16 border border-line bg-ivory px-2 py-1 text-xs text-ink focus:border-burgundy focus:outline-none"
                  aria-label="Stock quantity for all sizes"
                />
                <button
                  type="button"
                  onClick={applyBulkStock}
                  className="border border-burgundy/40 px-2.5 py-1 text-[10px] uppercase tracking-[0.14em] text-burgundy transition-colors hover:bg-burgundy hover:text-ivory"
                >
                  Apply to all
                </button>
              </div>
            )}

            {sizes.length === 0 ? (
              <p className="mt-4 border border-dashed border-line px-4 py-5 text-xs text-clay">
                Choose at least one size.
              </p>
            ) : (
              <div className="mt-4 overflow-x-auto">
                <table className="w-full min-w-[320px] border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-line text-left text-[9px] uppercase tracking-[0.14em] text-clay">
                      <th className="py-2 pr-3 font-normal">Size</th>
                      {colors.length > 0 && (
                        <th className="py-2 pr-3 font-normal">Colour</th>
                      )}
                      <th className="py-2 pr-3 font-normal">Stock</th>
                      <th className="py-2 font-normal">Price</th>
                    </tr>
                  </thead>
                  <tbody>
                    {variants.map((variant) => (
                      <tr
                        key={variantKey(variant.size, variant.color)}
                        className="border-b border-line/70 last:border-0"
                      >
                        <td className="py-2 pr-3 text-ink">{variant.size}</td>
                        {colors.length > 0 && (
                          <td className="py-2 pr-3 text-clay">{variant.color}</td>
                        )}
                        <td className="py-2 pr-3">
                          <input
                            type="number"
                            min={0}
                            step={1}
                            value={variant.stock}
                            onChange={(event) =>
                              setVariant(variant.size, variant.color, {
                                stock: Math.max(0, Number(event.target.value) || 0),
                              })
                            }
                            className="w-20 border border-line bg-paper px-2 py-1.5 text-ink focus:border-burgundy focus:outline-none"
                          />
                        </td>
                        <td className="py-2">
                          <input
                            type="number"
                            min={0}
                            step={1}
                            value={variant.price ?? ""}
                            placeholder={formatPrice(Number(basePrice) || 0).replace("Rs ", "")}
                            onChange={(event) => {
                              const next = Number(event.target.value);
                              setVariant(variant.size, variant.color, {
                                price: next > 0 ? next : undefined,
                              });
                            }}
                            className="w-24 border border-line bg-paper px-2 py-1.5 text-ink placeholder:text-clay/40 focus:border-burgundy focus:outline-none"
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      </div>

      <div className="flex items-center justify-end gap-3 border-t border-line pt-6">
        <Link
          href="/admin/products"
          className="border border-line px-5 py-2.5 text-[10px] uppercase tracking-[0.16em] text-clay transition-colors hover:border-burgundy hover:text-burgundy"
        >
          Cancel
        </Link>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 bg-burgundy px-6 py-2.5 text-[10px] uppercase tracking-[0.18em] text-ivory transition-colors hover:bg-burgundy-deep disabled:opacity-50"
        >
          {saving ? <Loader2 size={13} className="animate-spin" /> : <Save size={13} strokeWidth={1.5} />}
          {saving ? "Saving…" : "Save piece"}
        </button>
      </div>
    </form>
  );
}
