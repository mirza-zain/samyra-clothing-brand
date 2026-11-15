"use client";

import { useState } from "react";
import { ArrowRight, Package, Search, Truck } from "lucide-react";

type Status = "idle" | "missing" | "found";

const steps = [
  { label: "Order placed", note: "Nov 10, 2026 · 09:14" },
  { label: "Packed at studio", note: "Nov 10, 2026 · 16:40" },
  { label: "Shipped", note: "Nov 11, 2026 · 08:20" },
  { label: "Out for delivery", note: "Expected today" },
];

const pattern = /^SAMY-\d{4}$/i;

export default function TrackPage() {
  const [orderId, setOrderId] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [submittedId, setSubmittedId] = useState("");

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const value = orderId.trim();
    setSubmittedId(value);
    setStatus(pattern.test(value) ? "found" : "missing");
  };

  return (
    <div className="mx-auto max-w-[1500px] px-5 sm:px-8 lg:px-10">
      <header className="border-b border-line py-12 lg:py-16">
        <p className="text-[10px] uppercase tracking-[0.28em] text-clay">
          Orders
        </p>
        <h1 className="mt-3 font-display text-5xl leading-none text-ink lg:text-6xl">
          Track your order
        </h1>
        <p className="mt-4 max-w-md text-sm leading-relaxed text-clay">
          Enter the order number from your confirmation email to see where your
          pieces are.
        </p>
      </header>

      <div className="grid gap-14 py-14 lg:grid-cols-12 lg:gap-20 lg:py-20">
        <div className="lg:col-span-5">
          <form onSubmit={handleSubmit}>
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
                  onChange={(event) => setOrderId(event.target.value)}
                  placeholder="SAMY-1234"
                  className="w-full bg-transparent py-1 text-sm text-ink placeholder:text-clay/60 focus:outline-none"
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
            Tip: the number starts with{" "}
            <span className="text-ink">SAMY-</span> followed by four digits. For
            example, <span className="text-ink">SAMY-1024</span>.
          </p>
        </div>

        <div className="lg:col-span-7">
          {status === "idle" && (
            <div className="flex h-full min-h-64 flex-col items-center justify-center border border-dashed border-line px-8 py-16 text-center">
              <Truck size={26} strokeWidth={1.25} className="text-clay" />
              <p className="mt-4 font-display text-2xl text-ink">
                Nothing to show yet
              </p>
              <p className="mt-2 max-w-xs text-sm text-clay">
                Your order status will appear here once you enter a valid
                number.
              </p>
            </div>
          )}

          {status === "missing" && (
            <div className="flex h-full min-h-64 flex-col items-center justify-center border border-line px-8 py-16 text-center">
              <Package size={26} strokeWidth={1.25} className="text-clay" />
              <p className="mt-4 font-display text-2xl text-ink">
                No order found
              </p>
              <p className="mt-2 max-w-xs text-sm text-clay">
                We couldn&apos;t find <span className="text-ink">{submittedId}</span>.
                Check your confirmation email and try again.
              </p>
            </div>
          )}

          {status === "found" && (
            <div className="border border-line">
              <div className="flex flex-col gap-4 border-b border-line px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.2em] text-clay">
                    Order
                  </p>
                  <p className="mt-1 font-display text-2xl text-ink">
                    {submittedId.toUpperCase()}
                  </p>
                </div>
                <span className="self-start bg-burgundy/10 px-3 py-1 text-[10px] uppercase tracking-[0.18em] text-burgundy sm:self-auto">
                  In transit
                </span>
              </div>

              <div className="grid gap-6 border-b border-line px-6 py-5 sm:grid-cols-3">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.18em] text-clay">
                    Items
                  </p>
                  <p className="mt-1 text-sm text-ink">2 pieces</p>
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-[0.18em] text-clay">
                    Total
                  </p>
                  <p className="mt-1 text-sm text-ink">Rs 17,700</p>
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-[0.18em] text-clay">
                    Destination
                  </p>
                  <p className="mt-1 text-sm text-ink">D.H.A, Lahore</p>
                </div>
              </div>

              <ol className="px-6 py-6">
                {steps.map((step, index) => {
                  const current = index === steps.length - 1;
                  return (
                    <li key={step.label} className="relative flex gap-4 pb-7 last:pb-0">
                      {index < steps.length - 1 && (
                        <span
                          aria-hidden
                          className="absolute left-[5px] top-3 h-full w-px bg-line"
                        />
                      )}
                      <span
                        aria-hidden
                        className={`relative mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${
                          current
                            ? "bg-burgundy ring-4 ring-burgundy/15"
                            : "bg-ink"
                        }`}
                      />
                      <div>
                        <p
                          className={`text-sm ${
                            current ? "text-burgundy" : "text-ink"
                          }`}
                        >
                          {step.label}
                        </p>
                        <p className="mt-0.5 text-xs text-clay">{step.note}</p>
                      </div>
                    </li>
                  );
                })}
              </ol>

              <div className="flex items-center gap-3 border-t border-line px-6 py-4">
                <Truck size={15} strokeWidth={1.5} className="text-gold" />
                <p className="text-xs text-clay">
                  Shipped with Samyra Express · tracking updates every 12 hours
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
