import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { ArrowLeft, ExternalLink, Phone } from "lucide-react";
import { getOrderById } from "@/app/lib/admin-orders";
import { formatDateTime, formatPrice } from "@/app/lib/format";
import {
  ORDER_STATUS_LABELS,
  PAYMENT_STATUS_LABELS,
} from "@/app/lib/order-status";
import OrderStatusForm from "../../(component)/OrderStatusForm";

export const instant = false;

export const metadata: Metadata = {
  title: "Order · Admin",
  robots: { index: false, follow: false },
};

export default async function AdminOrderPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await connection();
  const { id } = await params;
  const orderId = Number(id);
  if (!Number.isInteger(orderId)) notFound();

  const order = await getOrderById(orderId);
  if (!order) notFound();

  return (
    <main className="mx-auto max-w-5xl px-5 py-10 sm:px-8 lg:px-10">
      <header className="flex flex-col gap-4 border-b border-line pb-8 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Link
            href="/admin/orders"
            className="inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.18em] text-clay transition-colors hover:text-burgundy"
          >
            <ArrowLeft size={13} strokeWidth={1.5} />
            Orders
          </Link>
          <h1 className="mt-3 font-sans font-semibold text-4xl leading-none tracking-tight text-ink lg:text-5xl">
            {order.trackingId}
          </h1>
          <p className="mt-3 text-sm text-clay">
            Placed {formatDateTime(order.createdAt)}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href={`/admin/orders/${order.id}/invoice`}
            className="inline-flex items-center gap-2 border border-line bg-paper px-4 py-2 text-[10px] uppercase tracking-[0.16em] text-ink transition-colors hover:border-burgundy hover:text-burgundy"
          >
            Print invoice
          </Link>
          <span className="bg-burgundy/10 px-3 py-1.5 text-[10px] uppercase tracking-[0.16em] text-burgundy">
            {ORDER_STATUS_LABELS[order.status] ?? order.status}
          </span>
          <span className="bg-line/60 px-3 py-1.5 text-[10px] uppercase tracking-[0.16em] text-clay">
            {order.paymentMethod === "cod"
              ? "Cash on delivery"
              : PAYMENT_STATUS_LABELS[order.paymentStatus] ?? order.paymentStatus}
          </span>
        </div>
      </header>

      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <section className="border border-line bg-ivory p-5">
            <h2 className="font-sans font-medium text-xl text-ink">Customer</h2>
            <dl className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <dt className="text-[10px] uppercase tracking-[0.16em] text-clay">
                  Name
                </dt>
                <dd className="mt-1 text-sm text-ink">
                  {order.firstName} {order.lastName}
                </dd>
              </div>
              <div>
                <dt className="text-[10px] uppercase tracking-[0.16em] text-clay">
                  Phone
                </dt>
                <dd className="mt-1 flex items-center gap-2 text-sm text-ink">
                  <Phone size={13} strokeWidth={1.5} className="text-clay" />
                  {order.phoneNum}
                </dd>
              </div>
              <div>
                <dt className="text-[10px] uppercase tracking-[0.16em] text-clay">
                  Email
                </dt>
                <dd className="mt-1 text-sm text-ink">{order.email}</dd>
              </div>
              <div>
                <dt className="text-[10px] uppercase tracking-[0.16em] text-clay">
                  City
                </dt>
                <dd className="mt-1 text-sm text-ink">
                  {order.city}, {order.country}
                </dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-[10px] uppercase tracking-[0.16em] text-clay">
                  Address
                </dt>
                <dd className="mt-1 text-sm leading-relaxed text-ink">{order.address}</dd>
              </div>
            </dl>
          </section>

          <section className="border border-line bg-ivory p-5">
            <h2 className="font-sans font-medium text-xl text-ink">Items</h2>
            <ul className="mt-4 divide-y divide-line">
              {order.items.map((item) => (
                <li key={item.id} className="flex gap-4 py-4">
                  <div className="relative h-24 w-18 shrink-0 overflow-hidden bg-blush">
                    {item.image && (
                      <Image
                        src={item.image}
                        alt=""
                        fill
                        sizes="72px"
                        className="object-cover"
                      />
                    )}
                  </div>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <Link
                      href={`/product/${item.productId}`}
                      className="font-sans font-medium text-lg leading-tight text-ink transition-colors hover:text-burgundy"
                    >
                      {item.name}
                    </Link>
                    <p className="mt-1 text-[10px] uppercase tracking-[0.16em] text-clay">
                      {item.variantLabel ?? "One size"} · ×{item.quantity}
                    </p>
                    <p className="mt-auto text-sm text-ink">
                      {formatPrice(Number(item.price) * item.quantity)}
                    </p>
                  </div>
                </li>
              ))}
            </ul>

            <dl className="mt-4 space-y-2 border-t border-line pt-4 text-sm">
              <div className="flex justify-between">
                <dt className="text-clay">Subtotal</dt>
                <dd className="text-ink">{formatPrice(Number(order.subTotal))}</dd>
              </div>
              {Number(order.discountAmount) > 0 && (
                <div className="flex justify-between">
                  <dt className="text-clay">
                    Discount{order.discountCode ? ` (${order.discountCode})` : ""}
                  </dt>
                  <dd className="text-burgundy">
                    − {formatPrice(Number(order.discountAmount))}
                  </dd>
                </div>
              )}
              <div className="flex justify-between">
                <dt className="text-clay">Delivery</dt>
                <dd className="text-ink">
                  {Number(order.deliveryAmount) === 0
                    ? "Complimentary"
                    : formatPrice(Number(order.deliveryAmount))}
                </dd>
              </div>
              <div className="flex justify-between border-t border-line pt-3">
                <dt className="text-[11px] uppercase tracking-[0.18em] text-ink">
                  Total
                </dt>
                <dd className="text-base text-ink">
                  {formatPrice(Number(order.totalAmount))}
                </dd>
              </div>
            </dl>
          </section>
        </div>

        <div className="space-y-6 lg:col-span-5">
          <OrderStatusForm
            orderId={order.id}
            trackingId={order.trackingId}
            status={order.status}
            paymentStatus={order.paymentStatus}
          />

          <section className="border border-line bg-ivory p-5">
            <div className="flex items-baseline justify-between gap-3">
              <h2 className="font-sans font-medium text-xl text-ink">
                {order.paymentMethod === "cod" ? "Payment" : "Payment receipt"}
              </h2>
              {order.paymentReceipt && (
                <a
                  href={order.paymentReceipt}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-[10px] uppercase tracking-[0.14em] text-clay underline decoration-line underline-offset-4 hover:text-burgundy"
                >
                  Open
                  <ExternalLink size={11} strokeWidth={1.5} />
                </a>
              )}
            </div>

            {order.paymentMethod === "cod" ? (
              <>
                <p className="mt-4 text-sm text-ink">Cash on delivery</p>
                <p className="mt-2 text-xs leading-relaxed text-clay">
                  Collect <span className="text-ink">{formatPrice(Number(order.totalAmount))}</span> on
                  delivery. No transfer receipt is required for this order.
                </p>
              </>
            ) : order.paymentReceipt ? (
              <a
                href={order.paymentReceipt}
                target="_blank"
                rel="noreferrer"
                className="mt-4 block overflow-hidden border border-line bg-blush"
              >
                <div className="relative aspect-[4/5]">
                  <Image
                    src={order.paymentReceipt}
                    alt="Bank transfer receipt"
                    fill
                    sizes="(max-width: 1024px) 100vw, 420px"
                    className="object-contain"
                  />
                </div>
              </a>
            ) : (
              <p className="mt-4 border border-dashed border-line px-4 py-8 text-center text-xs text-clay">
                No receipt uploaded.
              </p>
            )}

            <p className="mt-3 text-xs leading-relaxed text-clay">
              {order.paymentMethod === "cod"
                ? "Confirm the order details with the customer before dispatch."
                : "Verify the transfer amount and sender before marking this order paid."}
            </p>
          </section>
        </div>
      </div>
    </main>
  );
}
