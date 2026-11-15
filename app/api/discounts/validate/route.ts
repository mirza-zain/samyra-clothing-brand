import { and, eq } from "drizzle-orm";
import { db } from "@/app/lib/db";
import { discountCodes } from "@/app/db/schema";
import { resolveDiscount } from "@/app/lib/orders";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const code = typeof body?.code === "string" ? body.code : "";
  const subtotal = Number(body?.subtotal ?? 0);

  if (!code.trim()) {
    return Response.json({ valid: false, message: "Enter a code." }, { status: 400 });
  }

  const result = await resolveDiscount(code, subtotal);
  if (!result.code) {
    return Response.json({
      valid: false,
      message: "This code is not valid for your order.",
    });
  }

  // Resolve a display label for fixed vs percentage codes.
  const rows = await db
    .select({ type: discountCodes.type, value: discountCodes.value })
    .from(discountCodes)
    .where(and(eq(discountCodes.code, result.code), eq(discountCodes.active, true)))
    .limit(1);

  const label = rows[0]
    ? rows[0].type === "fixed"
      ? `${rows[0].value} off`
      : `${rows[0].value}% off`
    : "Discount applied";

  return Response.json({
    valid: true,
    code: result.code,
    discount: result.discount,
    label,
  });
}
