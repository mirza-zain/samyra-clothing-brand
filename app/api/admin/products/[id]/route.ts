import { eq } from "drizzle-orm";
import { db } from "@/app/lib/db";
import { products } from "@/app/db/schema";
import { getAdminUser } from "@/app/lib/admin";
import { parseProductPayload } from "@/app/lib/product-input";

async function guard(request: Request) {
  const admin = await getAdminUser(request);
  return admin ? null : Response.json({ error: "Forbidden" }, { status: 403 });
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const denied = await guard(request);
  if (denied) return denied;

  const { id } = await params;
  const productId = Number(id);
  if (!Number.isInteger(productId)) {
    return Response.json({ error: "Invalid product." }, { status: 400 });
  }

  const rows = await db
    .select()
    .from(products)
    .where(eq(products.id, productId))
    .limit(1);

  if (!rows[0]) return Response.json({ error: "Not found" }, { status: 404 });
  return Response.json({ product: rows[0] });
}

async function update(request: Request, id: string) {
  const denied = await guard(request);
  if (denied) return denied;

  const productId = Number(id);
  if (!Number.isInteger(productId)) {
    return Response.json({ error: "Invalid product." }, { status: 400 });
  }

  const body = await request.json().catch(() => null);
  const parsed = parseProductPayload(body);
  if (!parsed.ok) {
    return Response.json({ error: parsed.error }, { status: 400 });
  }

  const data = parsed.data;

  const [updated] = await db
    .update(products)
    .set({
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
      updatedAt: new Date(),
    })
    .where(eq(products.id, productId))
    .returning();

  if (!updated) return Response.json({ error: "Not found" }, { status: 404 });
  return Response.json({ product: updated });
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  return update(request, id);
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  return update(request, id);
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const denied = await guard(request);
  if (denied) return denied;

  const { id } = await params;
  const productId = Number(id);
  if (!Number.isInteger(productId)) {
    return Response.json({ error: "Invalid product." }, { status: 400 });
  }

  try {
    const [deleted] = await db
      .delete(products)
      .where(eq(products.id, productId))
      .returning({ id: products.id });

    if (!deleted) return Response.json({ error: "Not found" }, { status: 404 });
    return Response.json({ ok: true });
  } catch {
    return Response.json(
      {
        error:
          "This piece appears in past orders. Set it to inactive instead of deleting.",
      },
      { status: 409 },
    );
  }
}
