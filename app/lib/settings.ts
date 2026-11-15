import { asc, eq } from "drizzle-orm";
import { db } from "@/app/lib/db";
import { deliveryCharges, storeSettings } from "@/app/db/schema";
import {
  DEFAULT_DELIVERY_SETTINGS,
  type DeliveryCity,
  type DeliverySettings,
} from "@/app/lib/delivery";

/**
 * Reads the store's delivery configuration. Falls back to sensible defaults if
 * the settings row has not been created yet (or the read fails).
 */
export async function getDeliverySettings(): Promise<DeliverySettings> {
  try {
    const rows = await db
      .select()
      .from(storeSettings)
      .where(eq(storeSettings.id, 1))
      .limit(1);

    const row = rows[0];
    if (!row) return DEFAULT_DELIVERY_SETTINGS;

    const fee = Number(row.deliveryFee);
    const internationalFee = Number(row.internationalFee);
    const threshold =
      row.freeDeliveryThreshold === null
        ? null
        : Number(row.freeDeliveryThreshold);

    return {
      deliveryFee:
        Number.isFinite(fee) && fee >= 0
          ? fee
          : DEFAULT_DELIVERY_SETTINGS.deliveryFee,
      internationalFee:
        Number.isFinite(internationalFee) && internationalFee >= 0
          ? internationalFee
          : DEFAULT_DELIVERY_SETTINGS.internationalFee,
      freeDeliveryThreshold:
        threshold !== null && Number.isFinite(threshold) && threshold > 0
          ? threshold
          : null,
    };
  } catch {
    return DEFAULT_DELIVERY_SETTINGS;
  }
}

/** All city rates, including inactive ones (for the admin panel). */
export async function getDeliveryCities(): Promise<DeliveryCity[]> {
  try {
    const rows = await db
      .select()
      .from(deliveryCharges)
      .orderBy(asc(deliveryCharges.city));

    return rows.map((row) => ({
      id: row.id,
      city: row.city,
      amount: Number(row.amount),
      active: row.active,
    }));
  } catch {
    return [];
  }
}

export async function getActiveDeliveryCities(): Promise<DeliveryCity[]> {
  const cities = await getDeliveryCities();
  return cities.filter((city) => city.active);
}
