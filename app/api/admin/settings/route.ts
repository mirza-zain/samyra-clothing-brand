import { db } from "@/app/lib/db";
import { storeSettings } from "@/app/db/schema";
import { getAdminUser } from "@/app/lib/admin";
import {
  getDeliverySettings,
  getSizeChartImage,
  getStoryContent,
  getStoreContactAndBank,
} from "@/app/lib/settings";
import type { DeliverySettings } from "@/app/lib/delivery";

function textOrUndefined(value: unknown) {
  if (value === undefined) return undefined;
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed ? trimmed : null;
}

function numberOrNull(value: unknown) {
  if (value === null || value === undefined || value === "") return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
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

  const [settings, sizeChartImage, story, contactAndBank] = await Promise.all([
    getDeliverySettings(),
    getSizeChartImage(),
    getStoryContent(),
    getStoreContactAndBank(),
  ]);
  return Response.json({ settings, sizeChartImage, story, contactAndBank });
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

  const sizeChartImage =
    input.sizeChartImage === undefined
      ? undefined
      : typeof input.sizeChartImage === "string" && input.sizeChartImage.trim()
        ? input.sizeChartImage.trim()
        : null;

  const bankName = textOrUndefined(input.bankName);
  const bankAccountTitle = textOrUndefined(input.bankAccountTitle);
  const bankAccountNumber = textOrUndefined(input.bankAccountNumber);
  const bankIban = textOrUndefined(input.bankIban);
  const bankNote = textOrUndefined(input.bankNote);
  const contactEmail = textOrUndefined(input.contactEmail);
  const instagramHandle = textOrUndefined(input.instagramHandle);
  const instagramUrl = textOrUndefined(input.instagramUrl);
  const facebookLabel = textOrUndefined(input.facebookLabel);
  const facebookUrl = textOrUndefined(input.facebookUrl);
  const storyLabel = textOrUndefined(input.storyLabel);
  const storyHeading = textOrUndefined(input.storyHeading);
  const storyParagraphOne = textOrUndefined(input.storyParagraphOne);
  const storyParagraphTwo = textOrUndefined(input.storyParagraphTwo);
  const storyImage =
    input.storyImage === undefined
      ? undefined
      : typeof input.storyImage === "string" && input.storyImage.trim()
        ? input.storyImage.trim()
        : null;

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
    ...(sizeChartImage !== undefined ? { sizeChartImage } : {}),
    ...(bankName !== undefined ? { bankName } : {}),
    ...(bankAccountTitle !== undefined ? { bankAccountTitle } : {}),
    ...(bankAccountNumber !== undefined ? { bankAccountNumber } : {}),
    ...(bankIban !== undefined ? { bankIban } : {}),
    ...(bankNote !== undefined ? { bankNote } : {}),
    ...(contactEmail !== undefined ? { contactEmail } : {}),
    ...(instagramHandle !== undefined ? { instagramHandle } : {}),
    ...(instagramUrl !== undefined ? { instagramUrl } : {}),
    ...(facebookLabel !== undefined ? { facebookLabel } : {}),
    ...(facebookUrl !== undefined ? { facebookUrl } : {}),
    ...(storyLabel !== undefined ? { storyLabel } : {}),
    ...(storyHeading !== undefined ? { storyHeading } : {}),
    ...(storyParagraphOne !== undefined ? { storyParagraphOne } : {}),
    ...(storyParagraphTwo !== undefined ? { storyParagraphTwo } : {}),
    ...(storyImage !== undefined ? { storyImage } : {}),
    updatedAt: new Date(),
  };

  try {
    await db
      .insert(storeSettings)
      .values({ id: 1, ...values })
      .onConflictDoUpdate({ target: storeSettings.id, set: values });
  } catch (error) {
    console.error("Failed to save delivery settings:", error);
    const code = getDatabaseErrorCode(error);
    if (code === "42P01" || code === "42703") {
      return Response.json(
        {
          error:
            "Delivery settings are not configured in the database. Run database migrations.",
        },
        { status: 500 },
      );
    }
    return Response.json(
      { error: "Could not save delivery settings." },
      { status: 500 },
    );
  }

  const [savedSizeChart, contactAndBank] = await Promise.all([
    sizeChartImage !== undefined ? Promise.resolve(sizeChartImage) : getSizeChartImage(),
    getStoreContactAndBank(),
  ]);
  const story = await getStoryContent();

  return Response.json({
    settings,
    sizeChartImage: savedSizeChart,
    contactAndBank,
    story,
  });
}
