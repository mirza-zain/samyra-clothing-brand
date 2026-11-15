import { eq, inArray, sql } from "drizzle-orm";
import { db } from "@/app/lib/db";
import { discountCodes, orderItems, orders, products } from "@/app/db/schema";
import { quoteDelivery } from "@/app/lib/delivery";
import { getActiveDeliveryCities, getDeliverySettings } from "@/app/lib/settings";
import { makeTrackingId, resolveDiscount } from "@/app/lib/orders";
import { sendNewOrderNotification } from "@/app/lib/push";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

interface IncomingItem {
  productId: number;
  size?: string;
  color?: string;
  quantity: number;
}

function variantLabel(size?: string, color?: string) {
  return [size, color].filter(Boolean).join(" / ") || null;
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  if (!body) return Response.json({ error: "Invalid request." }, { status: 400 });

  const {
    firstName,
    lastName,
    email,
    phoneNum,
    address,
    city,
    country,
    discountCode,
    paymentMethod,
    paymentReceipt,
    items,
  } = body as Record<string, unknown>;

  const text = (value: unknown) => (typeof value === "string" ? value.trim() : "");

  const customer = {
    firstName: text(firstName),
    lastName: text(lastName),
    email: text(email).toLowerCase(),
    phoneNum: text(phoneNum),
    address: text(address),
    city: text(city),
    country: text(country) || "Pakistan",
  };

  if (
    !customer.firstName ||
    !customer.lastName ||
    !customer.email ||
    !customer.phoneNum ||
    !customer.address ||
    !customer.city ||
    !customer.country
  ) {
    return Response.json(
      { error: "Please complete all delivery details." },
      { status: 400 },
    );
  }

  if (!EMAIL_RE.test(customer.email)) {
    return Response.json(
      { error: "Please enter a valid email address." },
      { status: 400 },
    );
  }

  const phoneDigits = customer.phoneNum.replace(/\D/g, "");
  if (phoneDigits.length < 7 || phoneDigits.length > 15) {
    return Response.json(
      { error: "Please enter a valid phone number (7–15 digits)." },
      { status: 400 },
    );
  }

  if (customer.address.length < 10) {
    return Response.json(
      { error: "Please provide a complete delivery address." },
      { status: 400 },
    );
  }

  if (customer.city.length < 2) {
    return Response.json(
      { error: "Please enter a valid city." },
      { status: 400 },
    );
  }

  const incoming = Array.isArray(items) ? (items as IncomingItem[]) : [];
  if (incoming.length === 0) {
    return Response.json({ error: "Your bag is empty." }, { status: 400 });
  }

  const receipt =
    typeof paymentReceipt === "string" && paymentReceipt.startsWith("http")
      ? paymentReceipt
      : null;

  const requestedMethod =
    paymentMethod === "cod" || paymentMethod === "bank_transfer"
      ? paymentMethod
      : "bank_transfer";

  const isKarachi =
    customer.city.trim().toLowerCase() === "karachi" &&
    ["pakistan", "pk"].includes(customer.country.trim().toLowerCase());
  const isCod = requestedMethod === "cod";

  if (isCod && !isKarachi) {
    return Response.json(
      { error: "Cash on delivery is only available in Karachi." },
      { status: 400 },
    );
  }

  if (!isCod && !receipt) {
    return Response.json(
      { error: "Please upload a screenshot of your bank transfer." },
      { status: 400 },
    );
  }

  const ids = Array.from(new Set(incoming.map((item) => Number(item.productId))));
  const rows = await db.select().from(products).where(inArray(products.id, ids));

  if (rows.length !== ids.length) {
    return Response.json({ error: "Some pieces are no longer available." }, { status: 400 });
  }

  const lines: {
    productId: number;
    quantity: number;
    price: number;
    size?: string;
    color?: string;
    variantLabel: string | null;
  }[] = [];

  for (const item of incoming) {
    const product = rows.find((row) => row.id === Number(item.productId));
    if (!product) continue;

    const quantity = Math.max(1, Math.floor(Number(item.quantity) || 1));
    const size = typeof item.size === "string" ? item.size : undefined;
    const color = typeof item.color === "string" ? item.color : undefined;

    const variant = product.variants?.find(
      (option) =>
        option.size === (size ?? option.size) && (color ? option.color === color : true),
    );

    if (!variant) {
      return Response.json(
        { error: `${product.name} is no longer available in that selection.` },
        { status: 400 },
      );
    }

    if (variant.stock < quantity) {
      return Response.json(
        {
          error: `Only ${variant.stock} left of ${product.name} (${variantLabel(size, color) ?? "one size"}).`,
        },
        { status: 400 },
      );
    }

    lines.push({
      productId: product.id,
      quantity,
      price: variant.price ?? Number(product.basePrice),
      size,
      color,
      variantLabel: variantLabel(size, color),
    });
  }

  const subTotal = lines.reduce((total, line) => total + line.price * line.quantity, 0);
  const promo = await resolveDiscount(
    typeof discountCode === "string" ? discountCode : undefined,
    subTotal,
  );
  const [deliverySettings, deliveryCities] = await Promise.all([
    getDeliverySettings(),
    getActiveDeliveryCities(),
  ]);
  const deliveryAmount = quoteDelivery(
    deliverySettings,
    deliveryCities,
    customer.city,
    customer.country,
    subTotal,
  ).amount;
  const totalAmount = Math.max(0, subTotal - promo.discount + deliveryAmount);

  let trackingId = makeTrackingId();
  for (let attempt = 0; attempt < 6; attempt += 1) {
    const existing = await db
      .select({ id: orders.id })
      .from(orders)
      .where(eq(orders.trackingId, trackingId))
      .limit(1);
    if (existing.length === 0) break;
    trackingId = makeTrackingId();
  }

  const order = await db.transaction(async (tx) => {
    const [created] = await tx
      .insert(orders)
      .values({
        trackingId,
        firstName: customer.firstName,
        lastName: customer.lastName,
        email: customer.email,
        phoneNum: customer.phoneNum,
        address: customer.address,
        city: customer.city,
        country: customer.country,
        subTotal: String(subTotal),
        discountAmount: String(promo.discount),
        deliveryAmount: String(deliveryAmount),
        totalAmount: String(totalAmount),
        discountCode: promo.code,
        status: "pending",
        paymentMethod: isCod ? "cod" : "bank_transfer",
        paymentStatus: isCod ? "unpaid" : "pending_verification",
        paymentReceipt: isCod ? null : receipt,
      })
      .returning();

    await tx.insert(orderItems).values(
      lines.map((line) => ({
        orderId: created.id,
        productId: line.productId,
        quantity: line.quantity,
        price: String(line.price),
        variantLabel: line.variantLabel,
        size: line.size ?? null,
        color: line.color ?? null,
      })),
    );

    if ("id" in promo && promo.id) {
      await tx
        .update(discountCodes)
        .set({ usedCount: sql`${discountCodes.usedCount} + 1` })
        .where(eq(discountCodes.id, promo.id));
    }

    // Decrement variant stock.
    const variantsByProduct = new Map<
      number,
      Array<{ size: string; color?: string; stock: number; price?: number }>
    >();

    for (const line of lines) {
      const product = rows.find((row) => row.id === line.productId);
      if (!product) continue;

      const currentVariants =
        variantsByProduct.get(line.productId) ??
        (product.variants ?? []).map((variant) => ({ ...variant }));

      const nextVariants = currentVariants.map((variant) => {
        const matches =
          variant.size === (line.size ?? variant.size) &&
          (line.color ? variant.color === line.color : true);
        return matches
          ? { ...variant, stock: Math.max(0, variant.stock - line.quantity) }
          : variant;
      });

      variantsByProduct.set(line.productId, nextVariants);
    }

    for (const [productId, variants] of variantsByProduct) {
      await tx
        .update(products)
        .set({ variants })
        .where(inArray(products.id, [productId]));
    }

    return created;
  });

  await sendNewOrderNotification({
    id: order.id,
    trackingId: order.trackingId,
    firstName: order.firstName,
    lastName: order.lastName,
    totalAmount: order.totalAmount,
  }).catch(() => undefined);

  return Response.json({ trackingId: order.trackingId });
}

export async function GET() {
  return Response.json({ error: "Not authorised." }, { status: 405 });
}
