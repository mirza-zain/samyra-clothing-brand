import { asc, eq } from "drizzle-orm";
import { db } from "@/app/lib/db";
import { deliveryCharges, storeSettings } from "@/app/db/schema";
import {
  DEFAULT_CONTACT_AND_BANK,
  type StoreContactAndBank,
} from "@/app/lib/bank";
import {
  DEFAULT_DELIVERY_SETTINGS,
  type DeliveryCity,
  type DeliverySettings,
} from "@/app/lib/delivery";

export { DEFAULT_CONTACT_AND_BANK, type StoreContactAndBank };

export const DEFAULT_STORY_CONTENT = {
  label: "Our Story",
  heading: "Made with ease.",
  paragraphOne:
    "Samyra is made from two names, Sameer and Yusra. Sameer means a gentle breeze, and Yusra means ease. Together they became the feeling behind every piece.",
  paragraphTwo:
    "We make ready-to-wear luxury basics in rich burgundy, chocolate brown and ivory, with quiet details and soft, comfortable cuts for everyday wear and the occasions that matter.",
  image: "/images/story-banner.jpg",
};

export type StoryContent = typeof DEFAULT_STORY_CONTENT;

export async function getStoryContent(): Promise<StoryContent> {
  try {
    const rows = await db
      .select({
        label: storeSettings.storyLabel,
        heading: storeSettings.storyHeading,
        paragraphOne: storeSettings.storyParagraphOne,
        paragraphTwo: storeSettings.storyParagraphTwo,
        image: storeSettings.storyImage,
      })
      .from(storeSettings)
      .where(eq(storeSettings.id, 1))
      .limit(1);

    const row = rows[0];
    return {
      label: row?.label?.trim() || DEFAULT_STORY_CONTENT.label,
      heading: row?.heading?.trim() || DEFAULT_STORY_CONTENT.heading,
      paragraphOne:
        row?.paragraphOne?.trim() || DEFAULT_STORY_CONTENT.paragraphOne,
      paragraphTwo:
        row?.paragraphTwo?.trim() || DEFAULT_STORY_CONTENT.paragraphTwo,
      image: row?.image?.trim() || DEFAULT_STORY_CONTENT.image,
    };
  } catch {
    return DEFAULT_STORY_CONTENT;
  }
}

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

/** Reads the uploaded size chart image URL from store settings, if any. */
export async function getSizeChartImage(): Promise<string | null> {
  try {
    const rows = await db
      .select({ sizeChartImage: storeSettings.sizeChartImage })
      .from(storeSettings)
      .where(eq(storeSettings.id, 1))
      .limit(1);

    const url = rows[0]?.sizeChartImage?.trim();
    return url ? url : null;
  } catch {
    return null;
  }
}

/** Reads bank account details and social/contact links, falling back to defaults. */
export async function getStoreContactAndBank(): Promise<StoreContactAndBank> {
  try {
    const rows = await db
      .select({
        bankName: storeSettings.bankName,
        bankAccountTitle: storeSettings.bankAccountTitle,
        bankAccountNumber: storeSettings.bankAccountNumber,
        bankIban: storeSettings.bankIban,
        bankNote: storeSettings.bankNote,
        contactEmail: storeSettings.contactEmail,
        instagramHandle: storeSettings.instagramHandle,
        instagramUrl: storeSettings.instagramUrl,
        facebookLabel: storeSettings.facebookLabel,
        facebookUrl: storeSettings.facebookUrl,
      })
      .from(storeSettings)
      .where(eq(storeSettings.id, 1))
      .limit(1);

    const row = rows[0];
    if (!row) return DEFAULT_CONTACT_AND_BANK;

    return {
      bankName: row.bankName?.trim() || DEFAULT_CONTACT_AND_BANK.bankName,
      bankAccountTitle:
        row.bankAccountTitle?.trim() || DEFAULT_CONTACT_AND_BANK.bankAccountTitle,
      bankAccountNumber:
        row.bankAccountNumber?.trim() || DEFAULT_CONTACT_AND_BANK.bankAccountNumber,
      bankIban: row.bankIban?.trim() || DEFAULT_CONTACT_AND_BANK.bankIban,
      bankNote: row.bankNote?.trim() || DEFAULT_CONTACT_AND_BANK.bankNote,
      contactEmail:
        row.contactEmail?.trim() || DEFAULT_CONTACT_AND_BANK.contactEmail,
      instagramHandle:
        row.instagramHandle?.trim() || DEFAULT_CONTACT_AND_BANK.instagramHandle,
      instagramUrl:
        row.instagramUrl?.trim() || DEFAULT_CONTACT_AND_BANK.instagramUrl,
      facebookLabel:
        row.facebookLabel?.trim() || DEFAULT_CONTACT_AND_BANK.facebookLabel,
      facebookUrl:
        row.facebookUrl?.trim() || DEFAULT_CONTACT_AND_BANK.facebookUrl,
    };
  } catch {
    return DEFAULT_CONTACT_AND_BANK;
  }
}
