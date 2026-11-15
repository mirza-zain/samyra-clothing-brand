import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { CheckCircle2, Clock, Copy } from "lucide-react";
import { getOrderByTrackingId } from "@/app/lib/orders";
import { bankDetails } from "@/app/lib/bank";
import { formatPrice } from "@/app/lib/format";

export const instant = false;

export const metadata: Metadata = {
  title: "Order confirmed",
  robots: { index: false, follow: false },
};

const statusCopy: Record<string, string> = {
  pending: "Awaiting confirmation",
  confirmed: "Confirmed",
  packed: "Packed",
  shipped: "Shipped",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

const paymentCopy: Record<string, string> = {
  unpaid: "Payment pending",
  pending_verification: "Receipt under review",
  paid: "Payment verified",
  refunded: "Refunded",
};

export default async function OrderPage({
  params,
}: {
  params: Promise<{ trackingId: string }>;
}) {
  await connection();
  const { trackingId } = await params;
  const order = await getOrderByTrackingId(trackingId);

  if (!order) notFound();

  const isCod = order.paymentMethod === "cod";
  const paymentLabel = isCod
    ? "Cash on delivery"
    : paymentCopy[order.paymentStatus] ?? order.paymentStatus;

  return (
    <div className="mx-auto max-w-[1100px] px-5 py-14 sm:px-8 lg:px-10 lg:py-20">
      <div className="flex flex-col gap-4 border-b border-line pb-8 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[10px] uppercase tracking-[0.28em] text-clay">
            Order received
          </p>
          <h1 className="mt-3 font-display text-4xl leading-none text-ink lg:text-5xl">
            Thank you, {order.firstName}
          </h1>
          <p className="mt-3 text-sm text-clay">
            {isCod
              ? "Please save your order number. We’ll confirm your cash on delivery order before dispatch."
              : "Please save your order number. We’ll confirm your order once your bank transfer has been verified."}
          </p>
        </div>
        <div className="border border-line bg-paper px-5 py-4">
          <p className="text-[10px] uppercase tracking-[0.18em] text-clay">
            Order number
          </p>
          <p className="mt-1 flex items-center gap-2 font-display text-2xl text-ink">
            {order.trackingId}
            <Copy size={14} strokeWidth={1.5} className="text-clay" />
          </p>
        </div>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <div className="flex items-start gap-3 border border-line bg-paper p-5">
          <Clock size={18} strokeWidth={1.5} className="mt-0.5 text-gold" />
          <div>
            <p className="text-[10px] uppercase tracking-[0.18em] text-clay">
              Status
            </p>
            <p className="mt-1 text-sm text-ink">
              {statusCopy[order.status] ?? order.status}
            </p>
          </div>
        </div>
        <div className="flex items-start gap-3 border border-line bg-paper p-5">
          <CheckCircle2 size={18} strokeWidth={1.5} className="mt-0.5 text-gold" />
          <div>
            <p className="text-[10px] uppercase tracking-[0.18em] text-clay">
              Payment
            </p>
            <p className="mt-1 text-sm text-ink">{paymentLabel}</p>
          </div>
        </div>
      </div>

      <div className="mt-10 grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <h2 className="text-[11px] uppercase tracking-[0.2em] text-ink">
            Items
          </h2>
          <ul className="mt-4 divide-y divide-line border-y border-line">
            {order.items.map((item, index) => (
              <li key={`${item.name}-${index}`} className="flex gap-4 py-4">
                <div className="relative h-24 w-18 shrink-0 overflow-hidden bg-blush">
                  {item.image && (
                    <Image
                      src={item.image}
                      alt={item.name}
                      fill
                      sizes="72px"
                      className="object-cover"
                    />
                  )}
                </div>
                <div className="flex flex-1 flex-col">
                  <p className="font-display text-lg text-ink">{item.name}</p>
                  <p className="mt-1 text-[10px] uppercase tracking-[0.16em] text-clay">
                    {item.variantLabel ?? "One size"} · ×{item.quantity}
                  </p>
                  <p className="mt-auto text-sm text-ink">
                    {formatPrice(item.price * item.quantity)}
                  </p>
                </div>
              </li>
            ))}
          </ul>

          <dl className="mt-6 space-y-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-clay">Subtotal</dt>
              <dd className="text-ink">{formatPrice(order.subTotal)}</dd>
            </div>
            {order.discountAmount > 0 && (
              <div className="flex justify-between">
                <dt className="text-clay">Discount</dt>
                <dd className="text-burgundy">− {formatPrice(order.discountAmount)}</dd>
              </div>
            )}
            <div className="flex justify-between">
              <dt className="text-clay">Delivery</dt>
              <dd className="text-ink">
                {order.deliveryAmount === 0
                  ? "Complimentary"
                  : formatPrice(order.deliveryAmount)}
              </dd>
            </div>
            <div className="flex justify-between border-t border-line pt-3">
              <dt className="text-[11px] uppercase tracking-[0.18em] text-ink">
                Total
              </dt>
              <dd className="text-base text-ink">{formatPrice(order.totalAmount)}</dd>
            </div>
          </dl>
        </div>

        <aside className="lg:col-span-5">
          <div className="border border-line bg-paper p-5">
            <h2 className="text-[11px] uppercase tracking-[0.2em] text-ink">
              {isCod ? "Payment" : "Payment details"}
            </h2>
            {isCod ? (
              <div className="mt-4 text-sm leading-relaxed text-clay">
                <p className="text-ink">Cash on delivery</p>
                <p className="mt-2">
                  Please keep{" "}
                  <span className="text-ink">
                    {formatPrice(order.totalAmount)}
                  </span>{" "}
                  ready at delivery. This option is available for Karachi orders.
                </p>
              </div>
            ) : (
              <>
                <dl className="mt-4 space-y-2 text-sm">
                  <div className="flex justify-between gap-3">
                    <dt className="text-clay">Bank</dt>
                    <dd className="text-right text-ink">{bankDetails.bankName}</dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-clay">Account title</dt>
                    <dd className="text-right text-ink">{bankDetails.accountTitle}</dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-clay">IBAN</dt>
                    <dd className="text-right tabular-nums text-ink">{bankDetails.iban}</dd>
                  </div>
                  <div className="flex justify-between gap-3 border-t border-line pt-2">
                    <dt className="text-clay">Amount</dt>
                    <dd className="text-right text-ink">{formatPrice(order.totalAmount)}</dd>
                  </div>
                </dl>

                {order.paymentReceipt ? (
                  <a
                    href={order.paymentReceipt}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-4 block text-[10px] uppercase tracking-[0.16em] text-clay underline decoration-line underline-offset-4 hover:text-burgundy"
                  >
                    View uploaded receipt
                  </a>
                ) : (
                  <p className="mt-4 text-xs text-clay">No receipt uploaded yet.</p>
                )}
              </>
            )}
          </div>

          <div className="mt-4 border border-line p-5 text-sm leading-relaxed text-clay">
            Questions? <Link href="/contact" className="text-ink underline decoration-line underline-offset-4 hover:text-burgundy">Contact us</Link> with your
            order number and we&apos;ll help.
          </div>

          <Link
            href={`/order/${order.trackingId}/invoice`}
            className="mt-4 inline-flex text-[10px] uppercase tracking-[0.18em] text-ink underline decoration-line underline-offset-4 hover:text-burgundy"
          >
            Print invoice / packing slip
          </Link>

          <Link
            href={`/track?order=${order.trackingId}`}
            className="mt-3 inline-flex text-[10px] uppercase tracking-[0.18em] text-ink underline decoration-line underline-offset-4 hover:text-burgundy"
          >
            Track this order
          </Link>
        </aside>
      </div>
    </div>
  );
}
