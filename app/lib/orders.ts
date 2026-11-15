import { and, eq } from "drizzle-orm";
import { db } from "@/app/lib/db";
import { discountCodes, orderItems, orders, products } from "@/app/db/schema";
import { ORDER_STATUSES, PAYMENT_STATUSES } from "@/app/lib/order-status";

export { ORDER_STATUSES, PAYMENT_STATUSES };

export function makeTrackingId() {
  const digits = Math.floor(100000 + Math.random() * 900000);
  return `SAMY-${digits}`;
}

export async function resolveDiscount(code: string | undefined, subtotal: number) {
  if (!code) return { discount: 0, code: null as string | null };

  const normalized = code.trim().toUpperCase();
  if (!normalized) return { discount: 0, code: null as string | null };

  const rows = await db
    .select()
    .from(discountCodes)
    .where(and(eq(discountCodes.code, normalized), eq(discountCodes.active, true)))
    .limit(1);

  const entry = rows[0];
  if (!entry) return { discount: 0, code: null as string | null };
  if (entry.expiresAt && entry.expiresAt.getTime() < Date.now()) {
    return { discount: 0, code: null as string | null };
  }
  if (entry.maxUses !== null && entry.usedCount >= entry.maxUses) {
    return { discount: 0, code: null as string | null };
  }
  if (subtotal < Number(entry.minAmount)) {
    return { discount: 0, code: null as string | null };
  }

  const value = Number(entry.value);
  const discount =
    entry.type === "fixed" ? value : Math.round((subtotal * value) / 100);

  return {
    discount: Math.min(Math.max(discount, 0), subtotal),
    code: entry.code,
    id: entry.id,
  };
}

export interface TrackedOrderItem {
  name: string;
  image: string | null;
  quantity: number;
  price: number;
  variantLabel: string | null;
}

export interface TrackedOrder {
  trackingId: string;
  firstName: string;
  lastName: string;
  email: string;
  phoneNum: string;
  address: string;
  city: string;
  country: string;
  status: string;
  paymentStatus: string;
  paymentMethod: string;
  paymentReceipt: string | null;
  subTotal: number;
  discountAmount: number;
  deliveryAmount: number;
  totalAmount: number;
  discountCode: string | null;
  createdAt: string;
  items: TrackedOrderItem[];
}

export async function getOrderByTrackingId(
  trackingId: string,
): Promise<TrackedOrder | null> {
  const rows = await db
    .select()
    .from(orders)
    .where(eq(orders.trackingId, trackingId.trim().toUpperCase()))
    .limit(1);

  const order = rows[0];
  if (!order) return null;

  const items = await db
    .select({
      name: products.name,
      image: products.images,
      quantity: orderItems.quantity,
      price: orderItems.price,
      variantLabel: orderItems.variantLabel,
    })
    .from(orderItems)
    .innerJoin(products, eq(orderItems.productId, products.id))
    .where(eq(orderItems.orderId, order.id));

  return {
    trackingId: order.trackingId,
    firstName: order.firstName,
    lastName: order.lastName,
    email: order.email,
    phoneNum: order.phoneNum,
    address: order.address,
    city: order.city,
    country: order.country,
    status: order.status,
    paymentStatus: order.paymentStatus,
    paymentMethod: order.paymentMethod,
    paymentReceipt: order.paymentReceipt,
    subTotal: Number(order.subTotal),
    discountAmount: Number(order.discountAmount),
    deliveryAmount: Number(order.deliveryAmount),
    totalAmount: Number(order.totalAmount),
    discountCode: order.discountCode,
    createdAt: order.createdAt.toISOString(),
    items: items.map((item) => ({
      name: item.name,
      image: item.image?.[0] ?? null,
      quantity: item.quantity,
      price: Number(item.price),
      variantLabel: item.variantLabel,
    })),
  };
}
