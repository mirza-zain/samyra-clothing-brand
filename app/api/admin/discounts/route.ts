import { desc } from "drizzle-orm";
import { db } from "@/app/lib/db";
import { discountCodes } from "@/app/db/schema";
import { getAdminUser } from "@/app/lib/admin";
import { parseDiscountPayload } from "@/app/lib/discount-input";

function isUniqueViolation(error: unknown) {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: string }).code === "23505"
  );
}

export async function GET(request: Request) {
  const admin = await getAdminUser(request);
  if (!admin) return Response.json({ error: "Forbidden" }, { status: 403 });

  const rows = await db
    .select()
    .from(discountCodes)
    .orderBy(desc(discountCodes.id));

  return Response.json({ codes: rows });
}

export async function POST(request: Request) {
  const admin = await getAdminUser(request);
  if (!admin) return Response.json({ error: "Forbidden" }, { status: 403 });

  const body = await request.json().catch(() => null);
  const parsed = parseDiscountPayload(body);
  if (!parsed.ok) {
    return Response.json({ error: parsed.error }, { status: 400 });
  }

  const data = parsed.data;

  try {
    const [created] = await db
      .insert(discountCodes)
      .values({
        code: data.code,
        type: data.type,
        value: String(data.value),
        minAmount: String(data.minAmount),
        maxUses: data.maxUses,
        expiresAt: data.expiresAt,
        active: data.active,
      })
      .returning();

    return Response.json({ code: created }, { status: 201 });
  } catch (error) {
    if (isUniqueViolation(error)) {
      return Response.json(
        { error: "That promo code already exists." },
        { status: 409 },
      );
    }
    return Response.json(
      { error: "Could not create this promo code." },
      { status: 500 },
    );
  }
}
