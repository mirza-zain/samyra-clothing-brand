import { eq } from "drizzle-orm";
import { db } from "@/app/lib/db";
import { deliveryCharges } from "@/app/db/schema";
import { getAdminUser } from "@/app/lib/admin";

function isUniqueViolation(error: unknown) {
  return getDatabaseErrorCode(error) === "23505";
}

function getDatabaseErrorCode(error: unknown): string | undefined {
  if (typeof error !== "object" || error === null) return undefined;

  const databaseError = error as { code?: unknown; cause?: unknown };
  if (typeof databaseError.code === "string") return databaseError.code;
  return getDatabaseErrorCode(databaseError.cause);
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
  const cityId = Number(id);
  if (!Number.isInteger(cityId)) {
    return Response.json({ error: "Invalid city." }, { status: 400 });
  }

  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return Response.json({ error: "Invalid request." }, { status: 400 });
  }

  const input = body as Record<string, unknown>;

  const [existing] = await db
    .select()
    .from(deliveryCharges)
    .where(eq(deliveryCharges.id, cityId))
    .limit(1);

  if (!existing) {
    return Response.json({ error: "Not found" }, { status: 404 });
  }

  const city =
    input.city === undefined
      ? existing.city
      : typeof input.city === "string"
        ? input.city.trim()
        : "";
  const amount =
    input.amount === undefined ? Number(existing.amount) : Number(input.amount);
  const active =
    input.active === undefined ? existing.active : Boolean(input.active);

  if (!city) {
    return Response.json({ error: "Enter a city name." }, { status: 400 });
  }
  if (city.length > 80) {
    return Response.json({ error: "City name is too long." }, { status: 400 });
  }
  if (!Number.isFinite(amount) || amount < 0) {
    return Response.json(
      { error: "Enter a delivery amount of 0 or more." },
      { status: 400 },
    );
  }

  try {
    const [updated] = await db
      .update(deliveryCharges)
      .set({
        city,
        amount: String(Math.round(amount)),
        active,
      })
      .where(eq(deliveryCharges.id, cityId))
      .returning();

    return Response.json({ city: updated });
  } catch (error) {
    if (isUniqueViolation(error)) {
      return Response.json(
        { error: "A rate for this city already exists." },
        { status: 409 },
      );
    }
    console.error("Failed to update delivery city rate:", error);
    if (getDatabaseErrorCode(error) === "42P01") {
      return Response.json(
        { error: "Delivery rates are not set up in the database. Run database migrations." },
        { status: 500 },
      );
    }
    return Response.json(
      { error: "Could not update this city rate." },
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
  const cityId = Number(id);
  if (!Number.isInteger(cityId)) {
    return Response.json({ error: "Invalid city." }, { status: 400 });
  }

  const [deleted] = await db
    .delete(deliveryCharges)
    .where(eq(deliveryCharges.id, cityId))
    .returning({ id: deliveryCharges.id });

  if (!deleted) {
    return Response.json({ error: "Not found" }, { status: 404 });
  }

  return Response.json({ ok: true, id: deleted.id });
}
