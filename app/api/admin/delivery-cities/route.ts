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

export async function GET(request: Request) {
  const admin = await getAdminUser(request);
  if (!admin) return Response.json({ error: "Forbidden" }, { status: 403 });

  const rows = await db
    .select()
    .from(deliveryCharges)
    .orderBy(deliveryCharges.city);

  return Response.json({ cities: rows });
}

export async function POST(request: Request) {
  const admin = await getAdminUser(request);
  if (!admin) return Response.json({ error: "Forbidden" }, { status: 403 });

  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return Response.json({ error: "Invalid request." }, { status: 400 });
  }

  const input = body as Record<string, unknown>;
  const city = typeof input.city === "string" ? input.city.trim() : "";
  const amount = Number(input.amount);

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
    const [created] = await db
      .insert(deliveryCharges)
      .values({
        city,
        amount: String(Math.round(amount)),
        active: input.active === undefined ? true : Boolean(input.active),
      })
      .returning();

    return Response.json({ city: created }, { status: 201 });
  } catch (error) {
    if (isUniqueViolation(error)) {
      return Response.json(
        { error: "A rate for this city already exists." },
        { status: 409 },
      );
    }
    console.error("Failed to add delivery city rate:", error);
    if (getDatabaseErrorCode(error) === "42P01") {
      return Response.json(
        { error: "Delivery rates are not set up in the database. Run database migrations." },
        { status: 500 },
      );
    }
    return Response.json(
      { error: "Could not add this city rate." },
      { status: 500 },
    );
  }
}
