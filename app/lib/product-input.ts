import type { ProductColor, ProductVariant } from "@/app/db/schema";

export interface ProductPayload {
  name: string;
  description: string;
  category: string;
  basePrice: number;
  images: string[];
  colors: ProductColor[];
  availableSizes: string[];
  variants: ProductVariant[];
  fabric: string | null;
  care: string | null;
  isNew: boolean;
  isActive: boolean;
}

type ParseResult =
  | { ok: true; data: ProductPayload }
  | { ok: false; error: string };

const MAX_TEXT = 6000;
const MAX_LIST = 30;

function text(value: unknown, max = 200) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

function numberValue(value: unknown) {
  if (value === "" || value === null || value === undefined) return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function stringList(value: unknown, max = MAX_LIST) {
  if (!Array.isArray(value)) return [];
  return Array.from(
    new Set(
      value
        .map((entry) => text(entry, 120))
        .filter(Boolean)
        .slice(0, max),
    ),
  );
}

function variantKey(size: string, color?: string) {
  return `${size}::${color ?? ""}`;
}

export function parseProductPayload(body: unknown): ParseResult {
  if (!body || typeof body !== "object") {
    return { ok: false, error: "Invalid product data." };
  }

  const input = body as Record<string, unknown>;

  const name = text(input.name, 160);
  const description = text(input.description, MAX_TEXT);
  const category = text(input.category, 60) || "clothes";
  const basePrice = numberValue(input.basePrice);

  if (!name) return { ok: false, error: "Product name is required." };
  if (!description) return { ok: false, error: "Description is required." };
  if (basePrice === null || basePrice < 0) {
    return { ok: false, error: "Enter a valid base price." };
  }

  const images = stringList(input.images);
  if (images.length === 0) {
    return { ok: false, error: "Add at least one product image." };
  }

  const rawColors = Array.isArray(input.colors) ? input.colors : [];
  const colors: ProductColor[] = [];
  const seenColors = new Set<string>();

  for (const entry of rawColors.slice(0, MAX_LIST)) {
    if (!entry || typeof entry !== "object") continue;
    const option = entry as Record<string, unknown>;
    const colorName = text(option.name, 60);
    if (!colorName) continue;
    const key = colorName.toLowerCase();
    if (seenColors.has(key)) continue;
    seenColors.add(key);

    const hex = text(option.hex, 20);
    colors.push({
      name: colorName,
      ...(hex ? { hex } : {}),
      images: stringList(option.images, 10),
    });
  }

  const availableSizes = stringList(input.availableSizes);

  const rawVariants = Array.isArray(input.variants) ? input.variants : [];
  const variants: ProductVariant[] = [];
  const seenVariants = new Set<string>();
  const sizes = new Set(availableSizes);

  for (const entry of rawVariants) {
    if (!entry || typeof entry !== "object") continue;
    const option = entry as Record<string, unknown>;
    const size = text(option.size, 30);
    if (!size) continue;

    const color = text(option.color, 60) || undefined;
    if (color && !colors.some((item) => item.name === color)) continue;

    const key = variantKey(size, color);
    if (seenVariants.has(key)) continue;    seenVariants.add(key);

    const stock = Math.max(0, Math.floor(numberValue(option.stock) ?? 0));
    const price = numberValue(option.price);

    sizes.add(size);
    variants.push({
      size,
      ...(color ? { color } : {}),
      stock,
      ...(price !== null && price > 0 ? { price } : {}),
    });
  }

  if (variants.length === 0) {
    return { ok: false, error: "Add at least one size with stock." };
  }

  const cleanSizes = Array.from(sizes);
  const orderedSizes = availableSizes.filter((size) => sizes.has(size));
  for (const size of cleanSizes) {
    if (!orderedSizes.includes(size)) orderedSizes.push(size);
  }

  // Always persist a complete size × colour matrix so the storefront can rely
  // on a variant existing for every selectable combination.
  const variantMap = new Map(
    variants.map((variant) => [variantKey(variant.size, variant.color), variant]),
  );
  const normalized: ProductVariant[] = [];

  for (const size of orderedSizes) {
    if (colors.length === 0) {
      normalized.push(
        variantMap.get(variantKey(size)) ?? { size, stock: 0 },
      );
      continue;
    }

    for (const color of colors) {
      normalized.push(
        variantMap.get(variantKey(size, color.name)) ?? {
          size,
          color: color.name,
          stock: 0,
        },
      );
    }
  }

  const fabric = text(input.fabric, 160);
  const care = text(input.care, 400);

  return {
    ok: true,
    data: {
      name,
      description,
      category,
      basePrice,
      images,
      colors,
      availableSizes: orderedSizes,
      variants: normalized,
      fabric: fabric || null,
      care: care || null,
      isNew: Boolean(input.isNew),
      isActive: input.isActive === undefined ? true : Boolean(input.isActive),
    },
  };
}
