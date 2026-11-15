"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Loader2, Save } from "lucide-react";
import type { DeliverySettings } from "@/app/lib/delivery";
import { formatPrice } from "@/app/lib/format";

const inputClass =
  "mt-1.5 w-full border border-line bg-paper px-3 py-2.5 text-sm text-ink placeholder:text-clay/50 transition-colors focus:border-burgundy focus:outline-none";

export default function DeliverySettingsForm({
  initial,
}: {
  initial: DeliverySettings;
}) {
  const router = useRouter();
  const [deliveryFee, setDeliveryFee] = useState(String(initial.deliveryFee));
  const [internationalFee, setInternationalFee] = useState(
    String(initial.internationalFee),
  );
  const [threshold, setThreshold] = useState(
    initial.freeDeliveryThreshold === null
      ? ""
      : String(initial.freeDeliveryThreshold),
  );
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const fee = Number(deliveryFee);
  const international = Number(internationalFee);

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    setMessage("");
    setError("");

    if (!Number.isFinite(fee) || fee < 0) {
      setError("Enter a delivery fee of 0 or more.");
      return;
    }
    if (!Number.isFinite(international) || international < 0) {
      setError("Enter an international delivery fee of 0 or more.");
      return;
    }

    setSaving(true);
    try {
      const response = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          deliveryFee: fee,
          internationalFee: international,
          freeDeliveryThreshold: threshold.trim() === "" ? null : threshold,
        }),
      });
      const data = await response.json().catch(() => null);

      if (!response.ok) {
        setError(data?.error ?? "Could not save delivery settings.");
        return;
      }

      setMessage("Delivery settings saved.");
      router.refresh();
    } catch {
      setError("Could not save delivery settings.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={save} className="mt-8 space-y-6">
      <section className="border border-line bg-ivory p-5 sm:p-6">
        <h2 className="font-sans font-medium text-xl text-ink">Default delivery fee</h2>
        <p className="mt-1 text-xs leading-relaxed text-clay">
          Used for any Pakistani city that has no specific rate below. Set it to
          0 if you want other cities to receive free delivery.
        </p>

        <label className="mt-5 block max-w-xs">
          <span className="text-[10px] uppercase tracking-[0.18em] text-clay">
            Other cities (Rs)
          </span>
          <input
            required
            type="number"
            min={0}
            step={1}
            value={deliveryFee}
            onChange={(event) => setDeliveryFee(event.target.value)}
            className={inputClass}
            placeholder="250"
          />
        </label>
      </section>

      <section className="border border-line bg-ivory p-5 sm:p-6">
        <h2 className="font-sans font-medium text-xl text-ink">
          International delivery
        </h2>
        <p className="mt-1 text-xs leading-relaxed text-clay">
          Applied to every order where the country is not Pakistan. This rate
          is always charged and ignores the free-delivery threshold.
        </p>

        <label className="mt-5 block max-w-xs">
          <span className="text-[10px] uppercase tracking-[0.18em] text-clay">
            International fee (Rs)
          </span>
          <input
            required
            type="number"
            min={0}
            step={1}
            value={internationalFee}
            onChange={(event) => setInternationalFee(event.target.value)}
            className={inputClass}
            placeholder="2500"
          />
        </label>
        <p className="mt-2 text-xs text-clay">
          {Number.isFinite(international)
            ? international <= 0
              ? "International delivery is free."
              : `International orders pay ${formatPrice(international)}.`
            : "Enter a valid amount."}
        </p>
      </section>

      <section className="border border-line bg-ivory p-5 sm:p-6">
        <h2 className="font-sans font-medium text-xl text-ink">Free delivery threshold</h2>
        <p className="mt-1 text-xs leading-relaxed text-clay">
          Optional. Pakistan orders at or above this amount get free delivery.
          Leave it blank to always charge the city rate. International orders
          are not affected.
        </p>

        <label className="mt-5 block max-w-xs">
          <span className="text-[10px] uppercase tracking-[0.18em] text-clay">
            Free over (Rs)
          </span>
          <input
            type="number"
            min={1}
            step={1}
            value={threshold}
            onChange={(event) => setThreshold(event.target.value)}
            className={inputClass}
            placeholder="Leave blank to never offer free delivery"
          />
        </label>

        <p className="mt-2 text-xs text-clay">
          {threshold.trim() === ""
            ? "No automatic free delivery. City rates always apply."
            : Number.isFinite(Number(threshold))
              ? `Pakistan orders of ${formatPrice(Number(threshold))} or more get free delivery.`
              : "Enter a valid amount or leave blank."}
        </p>
      </section>

      {message && (
        <p className="flex items-center gap-2 border border-burgundy/20 bg-burgundy/5 px-4 py-3 text-sm text-burgundy">
          <Check size={14} strokeWidth={2} />
          {message}
        </p>
      )}
      {error && (
        <p className="border border-burgundy/20 bg-burgundy/5 px-4 py-3 text-sm text-burgundy">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={saving}
        className="inline-flex items-center gap-2 bg-burgundy px-6 py-3 text-[10px] uppercase tracking-[0.18em] text-ivory transition-colors hover:bg-burgundy-deep disabled:opacity-50"
      >
        {saving ? (
          <Loader2 size={13} className="animate-spin" />
        ) : (
          <Save size={13} strokeWidth={1.5} />
        )}
        {saving ? "Saving…" : "Save settings"}
      </button>
    </form>
  );
}
