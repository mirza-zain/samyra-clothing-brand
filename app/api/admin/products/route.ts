import { desc } from "drizzle-orm";
import { db } from "@/app/lib/db";
import { products } from "@/app/db/schema";
import { getAdminUser } from "@/app/lib/admin";
import { parseProductPayload } from "@/app/lib/product-input";

export async function GET(request: Request) {
  const admin = await getAdminUser(request);
  if (!admin) return Response.json({ error: "Forbidden" }, { status: 403 });

  const rows = await db.select().from(products).orderBy(desc(products.createdAt));
  return Response.json({ products: rows });
}

export async function POST(request: Request) {
  const admin = await getAdminUser(request);
  if (!admin) return Response.json({ error: "Forbidden" }, { status: 403 });

  const body = await request.json().catch(() => null);
  const parsed = parseProductPayload(body);

  if (!parsed.ok) {
    return Response.json({ error: parsed.error }, { status: 400 });
  }

  const data = parsed.data;

  const [created] = await db
    .insert(products)
    .values({
      name: data.name,
      description: data.description,
      category: data.category,
      basePrice: String(data.basePrice),
      images: data.images,
      colors: data.colors,
      availableSizes: data.availableSizes,
      variants: data.variants,
      fabric: data.fabric,
      care: data.care,
      isNew: data.isNew,
      isActive: data.isActive,
    })
    .returning();

  return Response.json({ product: created }, { status: 201 });
}
