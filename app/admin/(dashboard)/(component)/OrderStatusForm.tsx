"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Save, Trash2 } from "lucide-react";
import {
  ORDER_STATUSES,
  ORDER_STATUS_LABELS,
  PAYMENT_STATUSES,
  PAYMENT_STATUS_LABELS,
} from "@/app/lib/order-status";

export default function OrderStatusForm({
  orderId,
  trackingId,
  status: initialStatus,
  paymentStatus: initialPaymentStatus,
}: {
  orderId: number;
  trackingId: string;
  status: string;
  paymentStatus: string;
}) {
  const router = useRouter();
  const [status, setStatus] = useState(initialStatus);
  const [paymentStatus, setPaymentStatus] = useState(initialPaymentStatus);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const dirty =
    status !== initialStatus || paymentStatus !== initialPaymentStatus;

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setMessage("");
    setError("");

    try {
      const response = await fetch(`/api/admin/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, paymentStatus }),
      });
      const data = await response.json().catch(() => null);

      if (!response.ok) {
        setError(data?.error ?? "Could not update this order.");
        return;
      }

      setMessage("Order updated.");
      router.refresh();
    } catch {
      setError("Could not update this order.");
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    if (
      !window.confirm(
        `Delete order ${trackingId}? This cannot be undone.`,
      )
    ) {
      return;
    }

    setDeleting(true);
    setMessage("");
    setError("");

    try {
      const response = await fetch(`/api/admin/orders/${orderId}`, {
        method: "DELETE",
      });
      const data = await response.json().catch(() => null);

      if (!response.ok) {
        setError(data?.error ?? "Could not delete this order.");
        return;
      }

      router.push("/admin/orders");
      router.refresh();
    } catch {
      setError("Could not delete this order.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <form onSubmit={save} className="border border-line bg-ivory p-5">
      <h2 className="font-sans font-medium text-xl text-ink">Fulfilment</h2>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="text-[10px] uppercase tracking-[0.18em] text-clay">
            Order status
          </span>
          <select
            value={status}
            onChange={(event) => setStatus(event.target.value)}
            className="mt-1.5 w-full border border-line bg-paper px-3 py-2.5 text-sm text-ink focus:border-burgundy focus:outline-none"
          >
            {ORDER_STATUSES.map((option) => (
              <option key={option} value={option}>
                {ORDER_STATUS_LABELS[option]}
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          <span className="text-[10px] uppercase tracking-[0.18em] text-clay">
            Payment
          </span>
          <select
            value={paymentStatus}
            onChange={(event) => setPaymentStatus(event.target.value)}
            className="mt-1.5 w-full border border-line bg-paper px-3 py-2.5 text-sm text-ink focus:border-burgundy focus:outline-none"
          >
            {PAYMENT_STATUSES.map((option) => (
              <option key={option} value={option}>
                {PAYMENT_STATUS_LABELS[option]}
              </option>
            ))}
          </select>
        </label>
      </div>

      {message && <p className="mt-3 text-xs text-burgundy">{message}</p>}
      {error && <p className="mt-3 text-xs text-burgundy">{error}</p>}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <button
          type="submit"
          disabled={saving || deleting || !dirty}
          className="inline-flex items-center gap-2 bg-burgundy px-5 py-2.5 text-[10px] uppercase tracking-[0.18em] text-ivory transition-colors hover:bg-burgundy-deep disabled:opacity-50"
        >
          {saving ? <Loader2 size={13} className="animate-spin" /> : <Save size={13} strokeWidth={1.5} />}
          {saving ? "Saving…" : "Update order"}
        </button>

        <button
          type="button"
          onClick={() => void remove()}
          disabled={saving || deleting}
          className="inline-flex items-center gap-2 border border-line px-4 py-2.5 text-[10px] uppercase tracking-[0.16em] text-clay transition-colors hover:border-burgundy hover:text-burgundy disabled:opacity-50"
        >
          {deleting ? <Loader2 size={13} className="animate-spin" /> : <Trash2 size={13} strokeWidth={1.5} />}
          {deleting ? "Deleting…" : "Delete order"}
        </button>
      </div>
    </form>
  );
}
