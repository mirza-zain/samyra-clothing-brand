import { and, desc, eq, ilike, ne, or } from "drizzle-orm";
import { db } from "@/app/lib/db";
import {
  products,
  type ProductColor,
  type ProductVariant,
} from "@/app/db/schema";

export type StoreColor = ProductColor;
export type StoreVariant = ProductVariant;

export interface StoreProduct {
  id: number;
  name: string;
  description: string;
  category: string;
  price: number;
  images: string[];
  colors: StoreColor[];
  sizes: string[];
  variants: StoreVariant[];
  fabric: string | null;
  care: string | null;
  isNew: boolean;
  isActive: boolean;
  /** Primary image for cards */
  image: string;
  totalStock: number;
}

const FALLBACK_IMAGE = "/images/imag1.jpg";

type ProductRow = typeof products.$inferSelect;

function mapProduct(row: ProductRow): StoreProduct {
  const images = row.images?.length ? row.images : [];
  const colors = row.colors ?? [];
  const variants = row.variants ?? [];

  const sizes =
    row.availableSizes?.length > 0
      ? row.availableSizes
      : Array.from(new Set(variants.map((variant) => variant.size)));

  return {
    id: row.id,
    name: row.name,
    description: row.description,
    category: row.category,
    price: Number(row.basePrice),
    images,
    colors,
    sizes,
    variants,
    fabric: row.fabric,
    care: row.care,
    isNew: row.isNew,
    isActive: row.isActive,
    image: images[0] ?? colors[0]?.images?.[0] ?? FALLBACK_IMAGE,
    totalStock: variants.reduce((total, variant) => total + (variant.stock ?? 0), 0),
  };
}

export async function getProducts(options?: {
  category?: string;
  query?: string;
  limit?: number;
}): Promise<StoreProduct[]> {
  const filters = [eq(products.isActive, true)];

  const category = options?.category;
  if (category === "new-arrivals") {
    filters.push(eq(products.isNew, true));
  } else if (category && category !== "all") {
    filters.push(eq(products.category, category));
  }

  const query = options?.query?.trim();
  if (query) {
    const pattern = `%${query}%`;
    const search = or(
      ilike(products.name, pattern),
      ilike(products.description, pattern),
    );
    if (search) filters.push(search);
  }

  const rows = await db
    .select()
    .from(products)
    .where(and(...filters))
    .orderBy(desc(products.isNew), desc(products.createdAt))
    .limit(options?.limit ?? 100);

  return rows.map(mapProduct);
}

export async function getProductById(id: number): Promise<StoreProduct | null> {
  const rows = await db
    .select()
    .from(products)
    .where(and(eq(products.id, id), eq(products.isActive, true)))
    .limit(1);

  return rows[0] ? mapProduct(rows[0]) : null;
}

export async function getProductRowById(id: number) {
  const rows = await db.select().from(products).where(eq(products.id, id)).limit(1);
  return rows[0] ?? null;
}

export async function getProductForAdmin(id: number): Promise<StoreProduct | null> {
  const row = await getProductRowById(id);
  return row ? mapProduct(row) : null;
}

export async function getRelatedProducts(
  category: string,
  excludeId: number,
  limit = 4,
): Promise<StoreProduct[]> {
  const rows = await db
    .select()
    .from(products)
    .where(
      and(
        eq(products.isActive, true),
        eq(products.category, category),
        ne(products.id, excludeId),
      ),
    )
    .orderBy(desc(products.createdAt))
    .limit(limit);

  return rows.map(mapProduct);
}

export async function getAllProductsForAdmin(): Promise<StoreProduct[]> {
  const rows = await db.select().from(products).orderBy(desc(products.createdAt));
  return rows.map(mapProduct);
}

/* ---------- Variant resolution ---------- */

export function findVariant(
  product: Pick<StoreProduct, "variants">,
  size?: string,
  color?: string,
): StoreVariant | undefined {
  return product.variants.find(
    (variant) =>
      variant.size === (size ?? variant.size) &&
      (color ? variant.color === color : true),
  );
}

export function priceFor(
  product: Pick<StoreProduct, "price" | "variants">,
  size?: string,
  color?: string,
): number {
  return findVariant(product, size, color)?.price ?? product.price;
}

export function stockFor(
  product: Pick<StoreProduct, "variants">,
  size?: string,
  color?: string,
): number {
  if (product.variants.length === 0) return 0;
  const variant = findVariant(product, size, color);
  return variant?.stock ?? 0;
}

export function isSoldOut(product: Pick<StoreProduct, "variants" | "totalStock">) {
  return product.totalStock <= 0;
}

export function imageForColor(
  product: Pick<StoreProduct, "images" | "colors">,
  colorName?: string,
): string {
  if (colorName) {
    const color = product.colors.find((option) => option.name === colorName);
    if (color?.images?.length) return color.images[0];
  }
  return product.images[0] ?? product.colors[0]?.images?.[0] ?? FALLBACK_IMAGE;
}
