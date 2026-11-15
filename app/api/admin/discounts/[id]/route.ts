import { eq } from "drizzle-orm";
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

async function guard(request: Request) {
  const admin = await getAdminUser(request);
  return admin ? null : Response.json({ error: "Forbidden" }, { status: 403 });
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const denied = await guard(request);
  if (denied) return denied;

  const { id } = await params;
  const codeId = Number(id);
  if (!Number.isInteger(codeId)) {
    return Response.json({ error: "Invalid promo code." }, { status: 400 });
  }

  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return Response.json({ error: "Invalid request." }, { status: 400 });
  }

  const input = body as Record<string, unknown>;

  const [existing] = await db
    .select()
    .from(discountCodes)
    .where(eq(discountCodes.id, codeId))
    .limit(1);

  if (!existing) {
    return Response.json({ error: "Not found" }, { status: 404 });
  }

  const parsed = parseDiscountPayload({
    code: input.code ?? existing.code,
    type: input.type ?? existing.type,
    value: input.value ?? existing.value,
    minAmount: input.minAmount ?? existing.minAmount,
    maxUses: input.maxUses === undefined ? existing.maxUses : input.maxUses,
    expiresAt:
      input.expiresAt === undefined ? existing.expiresAt : input.expiresAt,
    active: input.active === undefined ? existing.active : input.active,
  });

  if (!parsed.ok) {
    return Response.json({ error: parsed.error }, { status: 400 });
  }

  const data = parsed.data;

  try {
    const [updated] = await db
      .update(discountCodes)
      .set({
        code: data.code,
        type: data.type,
        value: String(data.value),
        minAmount: String(data.minAmount),
        maxUses: data.maxUses,
        expiresAt: data.expiresAt,
        active: data.active,
      })
      .where(eq(discountCodes.id, codeId))
      .returning();

    return Response.json({ code: updated });
  } catch (error) {
    if (isUniqueViolation(error)) {
      return Response.json(
        { error: "That promo code already exists." },
        { status: 409 },
      );
    }
    return Response.json(
      { error: "Could not update this promo code." },
      { status: 500 },
    );
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const denied = await guard(request);
  if (denied) return denied;

  const { id } = await params;
  const codeId = Number(id);
  if (!Number.isInteger(codeId)) {
    return Response.json({ error: "Invalid promo code." }, { status: 400 });
  }

  const [deleted] = await db
    .delete(discountCodes)
    .where(eq(discountCodes.id, codeId))
    .returning({ id: discountCodes.id });

  if (!deleted) {
    return Response.json({ error: "Not found" }, { status: 404 });
  }

  return Response.json({ ok: true, id: deleted.id });
}
