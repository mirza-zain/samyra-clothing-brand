import { desc, eq } from "drizzle-orm";
import { db } from "@/app/lib/db";
import { orderItems, orders, products } from "@/app/db/schema";

export async function listOrders() {
  return db.select().from(orders).orderBy(desc(orders.createdAt));
}

export async function getOrderById(id: number) {
  const rows = await db.select().from(orders).where(eq(orders.id, id)).limit(1);
  const order = rows[0];
  if (!order) return null;

  const items = await db
    .select({
      id: orderItems.id,
      productId: orderItems.productId,
      name: products.name,
      image: products.images,
      quantity: orderItems.quantity,
      price: orderItems.price,
      variantLabel: orderItems.variantLabel,
      size: orderItems.size,
      color: orderItems.color,
    })
    .from(orderItems)
    .leftJoin(products, eq(orderItems.productId, products.id))
    .where(eq(orderItems.orderId, order.id));

  return {
    ...order,
    items: items.map((item) => ({
      ...item,
      name: item.name ?? `Product #${item.productId}`,
      image: item.image?.[0] ?? null,
    })),
  };
}

export interface AdminOrderSummary {
  id: number;
  trackingId: string;
  name: string;
  email: string;
  city: string;
  totalAmount: number;
  status: string;
  paymentStatus: string;
  createdAt: string;
}

export async function listOrderSummaries(): Promise<AdminOrderSummary[]> {
  const rows = await listOrders();
  return rows.map((order) => ({
    id: order.id,
    trackingId: order.trackingId,
    name: `${order.firstName} ${order.lastName}`,
    email: order.email,
    city: order.city,
    totalAmount: Number(order.totalAmount),
    status: order.status,
    paymentStatus: order.paymentStatus,
    createdAt: order.createdAt.toISOString(),
  }));
}
