import { db } from "@/app/lib/db";
import { storeSettings } from "@/app/db/schema";
import { getAdminUser } from "@/app/lib/admin";
import { getDeliverySettings } from "@/app/lib/settings";
import type { DeliverySettings } from "@/app/lib/delivery";

function numberOrNull(value: unknown) {
  if (value === null || value === undefined || value === "") return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

export async function GET(request: Request) {
  const admin = await getAdminUser(request);
  if (!admin) return Response.json({ error: "Forbidden" }, { status: 403 });

  const settings = await getDeliverySettings();
  return Response.json({ settings });
}

export async function PATCH(request: Request) {
  const admin = await getAdminUser(request);
  if (!admin) return Response.json({ error: "Forbidden" }, { status: 403 });

  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return Response.json({ error: "Invalid request." }, { status: 400 });
  }

  const input = body as Record<string, unknown>;
  const current = await getDeliverySettings();

  const fee =
    input.deliveryFee === undefined
      ? current.deliveryFee
      : numberOrNull(input.deliveryFee);
  const internationalFee =
    input.internationalFee === undefined
      ? current.internationalFee
      : numberOrNull(input.internationalFee);
  const threshold =
    input.freeDeliveryThreshold === undefined
      ? current.freeDeliveryThreshold
      : numberOrNull(input.freeDeliveryThreshold);

  if (fee === null || fee < 0) {
    return Response.json(
      { error: "Enter a delivery fee of 0 or more." },
      { status: 400 },
    );
  }

  if (internationalFee === null || internationalFee < 0) {
    return Response.json(
      { error: "Enter an international delivery fee of 0 or more." },
      { status: 400 },
    );
  }

  if (
    input.freeDeliveryThreshold !== undefined &&
    input.freeDeliveryThreshold !== null &&
    input.freeDeliveryThreshold !== "" &&
    (threshold === null || threshold <= 0)
  ) {
    return Response.json(
      { error: "Enter a free delivery amount above 0, or leave it blank." },
      { status: 400 },
    );
  }

  const settings: DeliverySettings = {
    deliveryFee: Math.round(fee),
    internationalFee: Math.round(internationalFee),
    freeDeliveryThreshold: threshold === null ? null : Math.round(threshold),
  };

  const values = {
    deliveryFee: String(settings.deliveryFee),
    internationalFee: String(settings.internationalFee),
    freeDeliveryThreshold:
      settings.freeDeliveryThreshold === null
        ? null
        : String(settings.freeDeliveryThreshold),
    updatedAt: new Date(),
  };

  await db
    .insert(storeSettings)
    .values({ id: 1, ...values })
    .onConflictDoUpdate({ target: storeSettings.id, set: values });

  return Response.json({ settings });
}
