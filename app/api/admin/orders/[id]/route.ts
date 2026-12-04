import { eq } from "drizzle-orm";
import { db } from "@/app/lib/db";
import { orderItems, orders, products } from "@/app/db/schema";
import { getAdminUser } from "@/app/lib/admin";
import { ORDER_STATUSES, PAYMENT_STATUSES } from "@/app/lib/orders";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const admin = await getAdminUser(request);
  if (!admin) return Response.json({ error: "Forbidden" }, { status: 403 });

  const { id } = await params;
  const orderId = Number(id);
  if (!Number.isInteger(orderId)) {
    return Response.json({ error: "Invalid order." }, { status: 400 });
  }

  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return Response.json({ error: "Invalid request." }, { status: 400 });
  }

  const status = typeof body.status === "string" ? body.status : undefined;
  const paymentStatus =
    typeof body.paymentStatus === "string" ? body.paymentStatus : undefined;

  if (status && !ORDER_STATUSES.includes(status as (typeof ORDER_STATUSES)[number])) {
    return Response.json({ error: "Unknown order status." }, { status: 400 });
  }
  if (
    paymentStatus &&
    !PAYMENT_STATUSES.includes(paymentStatus as (typeof PAYMENT_STATUSES)[number])
  ) {
    return Response.json({ error: "Unknown payment status." }, { status: 400 });
  }
  if (!status && !paymentStatus) {
    return Response.json({ error: "Nothing to update." }, { status: 400 });
  }

  const [existing] = await db
    .select()
    .from(orders)
    .where(eq(orders.id, orderId))
    .limit(1);

  if (!existing) return Response.json({ error: "Not found" }, { status: 404 });

  const wasCancelled = existing.status === "cancelled";
  const willCancel = status === "cancelled";
  const stockDirection =
    status && wasCancelled !== willCancel ? (willCancel ? 1 : -1) : 0;

  const updated = await db.transaction(async (tx) => {
    if (stockDirection !== 0) {
      const items = await tx
        .select({
          productId: orderItems.productId,
          quantity: orderItems.quantity,
          size: orderItems.size,
          color: orderItems.color,
        })
        .from(orderItems)
        .where(eq(orderItems.orderId, orderId));

      for (const item of items) {
        const [product] = await tx
          .select()
          .from(products)
          .where(eq(products.id, item.productId))
          .limit(1)
          .for("update");

        if (!product) continue;

        const variants = (product.variants ?? []).map((variant) => {
          const matches =
            variant.size === (item.size ?? variant.size) &&
            (item.color ? variant.color === item.color : true);
          return matches
            ? {
                ...variant,
                stock: Math.max(0, variant.stock + item.quantity * stockDirection),
              }
            : variant;
        });

        await tx
          .update(products)
          .set({ variants, updatedAt: new Date() })
          .where(eq(products.id, item.productId));
      }
    }

    const [row] = await tx
      .update(orders)
      .set({
        ...(status ? { status } : {}),
        ...(paymentStatus ? { paymentStatus } : {}),
      })
      .where(eq(orders.id, orderId))
      .returning();

    return row;
  });

  return Response.json({ order: updated });
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const admin = await getAdminUser(request);
  if (!admin) return Response.json({ error: "Forbidden" }, { status: 403 });

  const { id } = await params;
  const orderId = Number(id);
  if (!Number.isInteger(orderId)) {
    return Response.json({ error: "Invalid order." }, { status: 400 });
  }

  const deleted = await db.transaction(async (tx) => {
    const [existing] = await tx
      .select()
      .from(orders)
      .where(eq(orders.id, orderId))
      .limit(1);

    if (!existing) return null;

    // Restore stock if the order was not already cancelled
    if (existing.status !== "cancelled") {
      const items = await tx
        .select({
          productId: orderItems.productId,
          quantity: orderItems.quantity,
          size: orderItems.size,
          color: orderItems.color,
        })
        .from(orderItems)
        .where(eq(orderItems.orderId, orderId));

      for (const item of items) {
        const [product] = await tx
          .select()
          .from(products)
          .where(eq(products.id, item.productId))
          .limit(1)
          .for("update");

        if (!product) continue;

        const variants = (product.variants ?? []).map((variant) => {
          const matches =
            variant.size === (item.size ?? variant.size) &&
            (item.color ? variant.color === item.color : true);
          return matches
            ? {
                ...variant,
                stock: Math.max(0, variant.stock + item.quantity),
              }
            : variant;
        });

        await tx
          .update(products)
          .set({ variants, updatedAt: new Date() })
          .where(eq(products.id, item.productId));
      }
    }

    await tx.delete(orders).where(eq(orders.id, orderId));
    return existing;
  });

  if (!deleted) return Response.json({ error: "Not found" }, { status: 404 });

  return Response.json({ deleted: true });
}
