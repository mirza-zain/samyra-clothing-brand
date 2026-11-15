import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { connection } from "next/server";
import { listOrderSummaries } from "@/app/lib/admin-orders";
import { formatDateTime, formatPrice } from "@/app/lib/format";
import {
  ORDER_STATUS_LABELS,
  PAYMENT_STATUS_LABELS,
} from "@/app/lib/order-status";

export const instant = false;

export const metadata: Metadata = {
  title: "Orders · Admin",
  robots: { index: false, follow: false },
};

export default async function AdminOrdersPage() {
  await connection();
  const orders = await listOrderSummaries();
  const pending = orders.filter((order) => order.status === "pending").length;
  const toVerify = orders.filter(
    (order) => order.paymentStatus === "pending_verification",
  ).length;

  return (
    <main className="mx-auto max-w-6xl px-5 py-10 sm:px-8 lg:px-10">
      <header className="border-b border-line pb-8">
        <p className="text-[10px] uppercase tracking-[0.28em] text-clay">Sales</p>
        <h1 className="mt-3 font-sans font-semibold text-4xl leading-none tracking-tight text-ink lg:text-5xl">
          Orders
        </h1>
        <p className="mt-3 text-sm text-clay">
          {orders.length} total · {pending} awaiting fulfilment · {toVerify}{" "}
          {toVerify === 1 ? "payment" : "payments"} to verify
        </p>
      </header>

      {orders.length === 0 ? (
        <div className="mt-10 border border-dashed border-line px-6 py-20 text-center">
          <p className="font-sans font-medium text-2xl text-ink">No orders yet</p>
          <p className="mt-2 text-sm text-clay">
            Orders will appear here once customers complete checkout.
          </p>
        </div>
      ) : (
        <div className="mt-8 overflow-x-auto">
          <table className="w-full min-w-[820px] border-collapse text-sm">
            <thead>
              <tr className="border-b border-line text-left text-[9px] uppercase tracking-[0.16em] text-clay">
                <th className="py-3 pr-4 font-normal">Order</th>
                <th className="py-3 pr-4 font-normal">Customer</th>
                <th className="py-3 pr-4 font-normal">Placed</th>
                <th className="py-3 pr-4 font-normal">Total</th>
                <th className="py-3 pr-4 font-normal">Status</th>
                <th className="py-3 pr-4 font-normal">Payment</th>
                <th className="py-3 text-right font-normal" />
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.id} className="border-b border-line/70 last:border-0">
                  <td className="py-4 pr-4">
                    <Link
                      href={`/admin/orders/${order.id}`}
                      className="font-sans font-medium text-lg text-ink transition-colors hover:text-burgundy"
                    >
                      {order.trackingId}
                    </Link>
                  </td>
                  <td className="py-4 pr-4">
                    <p className="text-ink">{order.name}</p>
                    <p className="text-[10px] text-clay">
                      {order.city} · {order.email}
                    </p>
                  </td>
                  <td className="py-4 pr-4 text-xs text-clay">
                    {formatDateTime(order.createdAt)}
                  </td>
                  <td className="py-4 pr-4 tabular-nums text-ink">
                    {formatPrice(order.totalAmount)}
                  </td>
                  <td className="py-4 pr-4">
                    <StatusPill
                      label={ORDER_STATUS_LABELS[order.status] ?? order.status}
                      tone={order.status}
                    />
                  </td>
                  <td className="py-4 pr-4">
                    <StatusPill
                      label={PAYMENT_STATUS_LABELS[order.paymentStatus] ?? order.paymentStatus}
                      tone={order.paymentStatus}
                    />
                  </td>
                  <td className="py-4 text-right">
                    <Link
                      href={`/admin/orders/${order.id}`}
                      aria-label={`Open ${order.trackingId}`}
                      className="inline-flex items-center gap-1 text-[10px] uppercase tracking-[0.16em] text-clay transition-colors hover:text-burgundy"
                    >
                      Open
                      <ArrowRight size={12} strokeWidth={1.5} />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}

function StatusPill({ label, tone }: { label: string; tone: string }) {
  const positive = ["delivered", "paid", "confirmed"].includes(tone);
  const warning = ["pending", "pending_verification", "packed"].includes(tone);
  return (
    <span
      className={`inline-block px-2 py-1 text-[9px] uppercase tracking-[0.14em] ${
        positive
          ? "bg-burgundy/10 text-burgundy"
          : warning
            ? "bg-gold/15 text-ink"
            : "bg-ink/10 text-clay"
      }`}
    >
      {label}
    </span>
  );
}
