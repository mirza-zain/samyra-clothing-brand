import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { connection } from "next/server";
import { count, eq } from "drizzle-orm";
import { db } from "@/app/lib/db";
import { newsletterSubscribers, products } from "@/app/db/schema";
import { listOrderSummaries } from "@/app/lib/admin-orders";
import { bankDetails } from "@/app/lib/bank";
import { formatDateTime, formatPrice } from "@/app/lib/format";
import {
  ORDER_STATUS_LABELS,
  PAYMENT_STATUS_LABELS,
} from "@/app/lib/order-status";
import NotificationToggle from "./(component)/NotificationToggle";

export const instant = false;

export const metadata: Metadata = {
  title: "Dashboard · Admin",
  robots: { index: false, follow: false },
};

export default async function AdminDashboardPage() {
  await connection();
  const [productStats] = await db
    .select({ total: count() })
    .from(products)
    .where(eq(products.isActive, true));

  const [subscriberStats] = await db
    .select({ total: count() })
    .from(newsletterSubscribers);

  const allOrders = await listOrderSummaries();
  const recentOrders = allOrders.slice(0, 5);

  const orderCount = allOrders.length;
  const pending = allOrders.filter((order) => order.status === "pending").length;
  const toVerify = allOrders.filter(
    (order) => order.paymentStatus === "pending_verification",
  ).length;
  const revenue = allOrders
    .filter((order) => order.paymentStatus === "paid")
    .reduce((total, order) => total + order.totalAmount, 0);

  const cards = [
    {
      label: "Active products",
      value: String(productStats?.total ?? 0),
      note: "Currently visible in store",
      href: "/admin/products",
    },
    {
      label: "Orders",
      value: String(orderCount),
      note: `${pending} awaiting fulfilment`,
      href: "/admin/orders",
    },
    {
      label: "Payments to verify",
      value: String(toVerify),
      note: "Bank transfer receipts awaiting review",
      href: "/admin/orders",
    },
    {
      label: "Verified revenue",
      value: formatPrice(revenue),
      note: "From paid orders",
      href: "/admin/orders",
    },
  ];

  return (
    <main className="mx-auto max-w-5xl px-5 py-10 sm:px-8 lg:px-10">
      <header className="border-b border-line pb-8">
        <p className="text-[10px] uppercase tracking-[0.28em] text-clay">Dashboard</p>
        <h1 className="mt-3 font-sans font-semibold text-4xl leading-none tracking-tight text-ink lg:text-5xl">
          Store overview
        </h1>
        <p className="mt-3 max-w-md text-sm text-clay">
          Manage products, review payments, and fulfil orders.{" "}
          {subscriberStats?.total ?? 0} newsletter{" "}
          {subscriberStats?.total === 1 ? "subscriber" : "subscribers"}.
        </p>
      </header>

      <div className="mt-8 space-y-6">
        {(bankDetails.accountNumber.includes("0000") ||
          bankDetails.iban.includes("0000")) && (
          <div className="border border-gold/40 bg-gold/10 px-5 py-4">
            <p className="text-[10px] uppercase tracking-[0.18em] text-ink">
              Bank details need updating
            </p>
            <p className="mt-1 text-sm leading-relaxed text-clay">
              Checkout is showing placeholder account details. Set{" "}
              <code className="text-ink">NEXT_PUBLIC_BANK_NAME</code>,{" "}
              <code className="text-ink">NEXT_PUBLIC_BANK_ACCOUNT_TITLE</code>,{" "}
              <code className="text-ink">NEXT_PUBLIC_BANK_ACCOUNT_NUMBER</code>, and{" "}
              <code className="text-ink">NEXT_PUBLIC_BANK_IBAN</code> in your
              environment before accepting bank transfer orders.
            </p>
          </div>
        )}

        <NotificationToggle />

        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {cards.map((card) => (
            <Link
              key={card.label}
              href={card.href}
              className="group border border-line bg-ivory p-5 transition-colors hover:border-burgundy/40"
            >
              <p className="text-[10px] uppercase tracking-[0.18em] text-clay">
                {card.label}
              </p>
              <p className="mt-3 font-sans font-semibold text-3xl tracking-tight text-ink">{card.value}</p>
              <p className="mt-1 text-xs text-clay">{card.note}</p>
            </Link>
          ))}
        </section>

        <section className="border border-line bg-ivory">
          <div className="flex items-center justify-between gap-4 border-b border-line px-5 py-4">
            <h2 className="font-sans font-medium text-xl text-ink">Recent orders</h2>
            <Link
              href="/admin/orders"
              className="inline-flex items-center gap-1 text-[10px] uppercase tracking-[0.16em] text-clay transition-colors hover:text-burgundy"
            >
              All orders
              <ArrowRight size={12} strokeWidth={1.5} />
            </Link>
          </div>

          {recentOrders.length === 0 ? (
            <p className="px-5 py-10 text-center text-sm text-clay">
              No orders yet. New orders will appear here once customers check out.
            </p>
          ) : (
            <ul className="divide-y divide-line">
              {recentOrders.map((order) => (
                <li key={order.id}>
                  <Link
                    href={`/admin/orders/${order.id}`}
                    className="flex flex-col gap-2 px-5 py-4 transition-colors hover:bg-paper sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div>
                      <p className="font-sans font-medium text-lg text-ink">{order.trackingId}</p>
                      <p className="text-[10px] uppercase tracking-[0.14em] text-clay">
                        {order.name} · {formatDateTime(order.createdAt)}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="bg-line/60 px-2 py-1 text-[9px] uppercase tracking-[0.14em] text-clay">
                        {PAYMENT_STATUS_LABELS[order.paymentStatus] ?? order.paymentStatus}
                      </span>
                      <span className="bg-burgundy/10 px-2 py-1 text-[9px] uppercase tracking-[0.14em] text-burgundy">
                        {ORDER_STATUS_LABELS[order.status] ?? order.status}
                      </span>
                      <span className="text-sm tabular-nums text-ink">
                        {formatPrice(order.totalAmount)}
                      </span>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="grid gap-4 sm:grid-cols-2">
          <Link
            href="/admin/products/new"
            className="border border-line bg-ivory p-5 transition-colors hover:border-burgundy/40"
          >
            <p className="text-[10px] uppercase tracking-[0.18em] text-clay">Catalogue</p>
            <p className="mt-2 font-sans font-medium text-2xl text-ink">Add a new piece</p>
            <p className="mt-1 text-xs text-clay">
              Images, colours, sizes and per-variant stock.
            </p>
          </Link>
          <Link
            href="/admin/products"
            className="border border-line bg-ivory p-5 transition-colors hover:border-burgundy/40"
          >
            <p className="text-[10px] uppercase tracking-[0.18em] text-clay">Inventory</p>
            <p className="mt-2 font-sans font-medium text-2xl text-ink">Manage stock</p>
            <p className="mt-1 text-xs text-clay">
              Update sizes, colour availability and pricing.
            </p>
          </Link>
        </section>
      </div>
    </main>
  );
}
