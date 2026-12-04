import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Package, Plus, Ruler, Truck } from "lucide-react";
import { connection } from "next/server";
import { count, eq } from "drizzle-orm";
import { db } from "@/app/lib/db";
import { products } from "@/app/db/schema";
import { listOrderSummaries } from "@/app/lib/admin-orders";
import { formatDateTime, formatPrice } from "@/app/lib/format";
import {
  ORDER_STATUS_LABELS,
  PAYMENT_STATUS_LABELS,
} from "@/app/lib/order-status";
import NotificationToggle from "./(component)/NotificationToggle";

export const instant = false;

export const metadata: Metadata = {
  title: "Overview · Admin",
  robots: { index: false, follow: false },
};

export default async function AdminDashboardPage() {
  await connection();
  const [productStats] = await db
    .select({ total: count() })
    .from(products)
    .where(eq(products.isActive, true));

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

  const quickActions = [
    {
      label: "Add new product",
      note: "Upload photos, price & sizes",
      href: "/admin/products/new",
      icon: Plus,
      primary: true,
    },
    {
      label: "Manage orders",
      note:
        toVerify > 0
          ? `${toVerify} payment${toVerify === 1 ? "" : "s"} waiting`
          : `${pending} pending dispatch`,
      href: "/admin/orders",
      icon: Package,
      primary: false,
    },
    {
      label: "Upload size chart",
      note: "Help buyers pick the right size",
      href: "/admin/settings#size-chart",
      icon: Ruler,
      primary: false,
    },
    {
      label: "Delivery charges",
      note: "Update city & shipping fees",
      href: "/admin/settings",
      icon: Truck,
      primary: false,
    },
  ];

  const cards = [
    {
      label: "Active products",
      value: String(productStats?.total ?? 0),
      href: "/admin/products",
    },
    {
      label: "Total orders",
      value: String(orderCount),
      href: "/admin/orders",
    },
    {
      label: "Payments to verify",
      value: String(toVerify),
      href: "/admin/orders",
    },
    {
      label: "Verified revenue",
      value: formatPrice(revenue),
      href: "/admin/orders",
    },
  ];

  return (
    <main className="mx-auto max-w-5xl px-5 py-10 sm:px-8 lg:px-10">
      <header className="border-b border-line pb-7">
        <p className="text-[10px] uppercase tracking-[0.28em] text-clay">
          Store Manager
        </p>
        <h1 className="mt-2.5 font-sans text-3xl font-semibold leading-none tracking-tight text-ink lg:text-4xl">
          Welcome back
        </h1>
        <p className="mt-2.5 text-sm text-clay">
          Quickly add products, check customer orders, or update your size
          chart and delivery rates.
        </p>
      </header>

      <div className="mt-8 space-y-8">
        {/* Quick actions */}
        <section>
          <p className="text-[10px] uppercase tracking-[0.2em] text-clay">
            Quick actions
          </p>
          <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {quickActions.map((action) => (
              <Link
                key={action.label}
                href={action.href}
                className={`flex items-start gap-3 border p-4 transition-colors ${
                  action.primary
                    ? "border-burgundy bg-burgundy text-ivory hover:bg-burgundy-deep"
                    : "border-line bg-ivory text-ink hover:border-burgundy/50"
                }`}
              >
                <action.icon
                  size={18}
                  strokeWidth={1.5}
                  className={action.primary ? "mt-0.5 text-sand" : "mt-0.5 text-burgundy"}
                />
                <div>
                  <p className="text-sm font-medium">{action.label}</p>
                  <p
                    className={`mt-0.5 text-xs ${
                      action.primary ? "text-sand/80" : "text-clay"
                    }`}
                  >
                    {action.note}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* Summary numbers */}
        <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {cards.map((card) => (
            <Link
              key={card.label}
              href={card.href}
              className="border border-line bg-ivory p-4 transition-colors hover:border-burgundy/40"
            >
              <p className="text-[10px] uppercase tracking-[0.16em] text-clay">
                {card.label}
              </p>
              <p className="mt-2 font-sans text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
                {card.value}
              </p>
            </Link>
          ))}
        </section>

        {/* Recent orders */}
        <section className="border border-line bg-ivory">
          <div className="flex items-center justify-between gap-4 border-b border-line px-5 py-4">
            <h2 className="font-sans text-lg font-medium text-ink">
              Recent orders
            </h2>
            <Link
              href="/admin/orders"
              className="inline-flex items-center gap-1 text-[10px] uppercase tracking-[0.16em] text-clay transition-colors hover:text-burgundy"
            >
              See all
              <ArrowRight size={12} strokeWidth={1.5} />
            </Link>
          </div>

          {recentOrders.length === 0 ? (
            <p className="px-5 py-10 text-center text-sm text-clay">
              No orders yet. Customer orders will show up here.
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
                      <p className="font-sans text-base font-medium text-ink">
                        {order.trackingId} · {order.name}
                      </p>
                      <p className="text-xs text-clay">
                        {formatDateTime(order.createdAt)}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="bg-line/60 px-2 py-1 text-[9px] uppercase tracking-[0.14em] text-clay">
                        {PAYMENT_STATUS_LABELS[order.paymentStatus] ??
                          order.paymentStatus}
                      </span>
                      <span className="bg-burgundy/10 px-2 py-1 text-[9px] uppercase tracking-[0.14em] text-burgundy">
                        {ORDER_STATUS_LABELS[order.status] ?? order.status}
                      </span>
                      <span className="text-sm font-medium tabular-nums text-ink">
                        {formatPrice(order.totalAmount)}
                      </span>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <NotificationToggle />
      </div>
    </main>
  );
}
