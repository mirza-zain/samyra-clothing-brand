"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { ArrowRight, Package, Search, Truck } from "lucide-react";
import { formatPrice } from "@/app/lib/format";

interface TrackedItem {
  name: string;
  image: string | null;
  quantity: number;
  price: number;
  variantLabel: string | null;
}

interface TrackedOrder {
  trackingId: string;
  firstName: string;
  status: string;
  paymentStatus: string;
  paymentMethod?: string;
  subTotal: number;
  discountAmount: number;
  deliveryAmount: number;
  totalAmount: number;
  createdAt: string;
  items: TrackedItem[];
}

const steps = ["pending", "confirmed", "packed", "shipped", "delivered"] as const;

const stepLabels: Record<string, string> = {
  pending: "Order placed",
  confirmed: "Confirmed",
  packed: "Packed",
  shipped: "Shipped",
  delivered: "Delivered",
};

const paymentLabels: Record<string, string> = {
  unpaid: "Payment pending",
  pending_verification: "Payment under review",
  paid: "Payment confirmed",
  refunded: "Refunded",
};

export default function TrackForm({ initialId = "" }: { initialId?: string }) {
  const [orderId, setOrderId] = useState(initialId);
  const [order, setOrder] = useState<TrackedOrder | null>(null);
  const [status, setStatus] = useState<"idle" | "loading" | "missing">(
    initialId ? "loading" : "idle",
  );

  const lookup = useCallback(async (value: string) => {
    const id = value.trim().toUpperCase();
    if (!id) return;
    setStatus("loading");
    try {
      const response = await fetch(`/api/track/${encodeURIComponent(id)}`);
      if (!response.ok) {
        setOrder(null);
        setStatus("missing");
        return;
      }
      const data = await response.json();
      setOrder(data.order);
      setStatus("idle");
    } catch {
      setOrder(null);
      setStatus("missing");
    }
  }, []);

  useEffect(() => {
    if (!initialId) return;
    const id = initialId.trim().toUpperCase();
    let active = true;

    fetch(`/api/track/${encodeURIComponent(id)}`)
      .then((response) => {
        if (!response.ok) throw new Error("Not found");
        return response.json();
      })
      .then((data) => {
        if (!active) return;
        setOrder(data.order);
        setStatus("idle");
      })
      .catch(() => {
        if (!active) return;
        setOrder(null);
        setStatus("missing");
      });

    return () => {
      active = false;
    };
  }, [initialId]);

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    void lookup(orderId);
  };

  const activeIndex = order ? steps.indexOf(order.status as (typeof steps)[number]) : -1;
  const cancelled = order?.status === "cancelled";

  return (
    <div className="mx-auto max-w-[1500px] px-5 sm:px-8 lg:px-10">
      <header className="border-b border-line py-12 lg:py-16">
        <p className="text-[10px] uppercase tracking-[0.28em] text-clay">Orders</p>
        <h1 className="mt-3 font-sans font-semibold text-5xl leading-none tracking-tight text-ink lg:text-6xl">
          Track your order
        </h1>
        <p className="mt-4 max-w-md text-sm leading-relaxed text-clay">
          Enter your order number to see the latest status of your delivery.
        </p>
      </header>

      <div className="grid gap-14 py-14 lg:grid-cols-12 lg:gap-20 lg:py-20">
        <div className="lg:col-span-5">
          <form onSubmit={submit}>
            <label className="block">
              <span className="text-[10px] uppercase tracking-[0.2em] text-clay">
                Order number
              </span>
              <div className="mt-2 flex items-center gap-3 border-b border-line pb-2 focus-within:border-burgundy">
                <Search size={15} strokeWidth={1.5} className="text-clay" />
                <input
                  type="text"
                  required
                  value={orderId}
                  onChange={(event) => setOrderId(event.target.value.toUpperCase())}
                  placeholder="SAMY-123456"
                  className="w-full bg-transparent py-1 text-sm uppercase tracking-[0.1em] text-ink placeholder:text-clay/60 focus:outline-none"
                />
              </div>
            </label>
            <button
              type="submit"
              className="mt-6 inline-flex items-center gap-3 bg-burgundy px-8 py-3.5 text-[11px] uppercase tracking-[0.22em] text-ivory transition-colors hover:bg-burgundy-deep"
            >
              Track order
              <ArrowRight size={14} strokeWidth={1.5} />
            </button>
          </form>

          <p className="mt-8 text-xs leading-relaxed text-clay">
            Your order number starts with <span className="text-ink">SAMY-</span>{" "}
            and can be found on your order confirmation page.
          </p>
        </div>

        <div className="lg:col-span-7">
          {status === "idle" && !order && (
            <div className="flex h-full min-h-64 flex-col items-center justify-center border border-dashed border-line px-8 py-16 text-center">
              <Truck size={26} strokeWidth={1.25} className="text-clay" />
              <p className="mt-4 font-sans font-medium text-2xl text-ink">
                Track an order
              </p>
              <p className="mt-2 max-w-xs text-sm text-clay">
                Enter a valid order number to view its current status.
              </p>
            </div>
          )}

          {status === "missing" && (
            <div className="flex h-full min-h-64 flex-col items-center justify-center border border-line px-8 py-16 text-center">
              <Package size={26} strokeWidth={1.25} className="text-clay" />
              <p className="mt-4 font-sans font-medium text-2xl text-ink">
                Order not found
              </p>
              <p className="mt-2 max-w-xs text-sm text-clay">
                We couldn&apos;t find an order matching{" "}
                <span className="text-ink">{orderId.trim().toUpperCase()}</span>.
                Please check the number and try again.
              </p>
            </div>
          )}

          {status === "loading" && (
            <div className="h-64 animate-pulse border border-line bg-line/30" />
          )}

          {order && status === "idle" && (
            <div className="border border-line">
              <div className="flex flex-col gap-3 border-b border-line px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.2em] text-clay">
                    Order
                  </p>
                  <p className="mt-1 font-sans font-medium text-2xl text-ink">
                    {order.trackingId}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <span
                    className={`self-start px-3 py-1 text-[10px] uppercase tracking-[0.18em] ${
                      cancelled
                        ? "bg-ink/10 text-ink"
                        : "bg-burgundy/10 text-burgundy"
                    }`}
                  >
                    {cancelled ? "Cancelled" : stepLabels[order.status] ?? order.status}
                  </span>
                  <span className="self-start bg-line/60 px-3 py-1 text-[10px] uppercase tracking-[0.18em] text-clay">
                    {order.paymentMethod === "cod"
                      ? "Cash on delivery"
                      : paymentLabels[order.paymentStatus] ?? order.paymentStatus}
                  </span>
                </div>
              </div>

              <ol className="px-6 py-6">
                {steps.map((step, index) => {
                  const current = index === activeIndex;
                  const done = !cancelled && index <= activeIndex;
                  return (
                    <li key={step} className="relative flex gap-4 pb-7 last:pb-0">
                      {index < steps.length - 1 && (
                        <span
                          aria-hidden
                          className={`absolute left-[5px] top-3 h-full w-px ${
                            done && index < activeIndex ? "bg-burgundy/40" : "bg-line"
                          }`}
                        />
                      )}
                      <span
                        aria-hidden
                        className={`relative mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${
                          current
                            ? "bg-burgundy ring-4 ring-burgundy/15"
                            : done
                              ? "bg-burgundy/60"
                              : "bg-line"
                        }`}
                      />
                      <div>
                        <p
                          className={`text-sm ${
                            current ? "text-burgundy" : done ? "text-ink" : "text-clay"
                          }`}
                        >
                          {stepLabels[step]}
                        </p>
                        {current && (
                          <p className="mt-0.5 text-xs text-clay">
                            Current status
                          </p>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ol>

              <div className="border-t border-line px-6 py-5">
                <p className="text-[10px] uppercase tracking-[0.18em] text-clay">
                  Items
                </p>
                <ul className="mt-3 space-y-3">
                  {order.items.map((item, index) => (
                    <li key={`${item.name}-${index}`} className="flex items-center gap-3">
                      <div className="relative h-14 w-10 shrink-0 overflow-hidden bg-blush">
                        {item.image && (
                          <Image
                            src={item.image}
                            alt={item.name}
                            fill
                            sizes="40px"
                            className="object-cover"
                          />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm text-ink">{item.name}</p>
                        <p className="text-[10px] uppercase tracking-[0.16em] text-clay">
                          {item.variantLabel ?? "One size"} · ×{item.quantity}
                        </p>
                      </div>
                      <p className="text-xs text-ink">
                        {formatPrice(item.price * item.quantity)}
                      </p>
                    </li>
                  ))}
                </ul>
                <div className="mt-4 flex justify-between border-t border-line pt-3 text-sm">
                  <span className="text-clay">Total</span>
                  <span className="text-ink">{formatPrice(order.totalAmount)}</span>
                </div>
              </div>

              <div className="flex items-center gap-3 border-t border-line px-6 py-4">
                <Truck size={15} strokeWidth={1.5} className="text-gold" />
                <p className="text-xs text-clay">
                  We&apos;ll update this page as your order progresses.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
