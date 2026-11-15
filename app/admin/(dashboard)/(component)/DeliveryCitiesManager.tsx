"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Loader2, Pencil, Plus, Trash2, X } from "lucide-react";
import type { DeliveryCity } from "@/app/lib/delivery";
import { formatPrice } from "@/app/lib/format";

const inputClass =
  "mt-1.5 w-full border border-line bg-paper px-3 py-2.5 text-sm text-ink placeholder:text-clay/50 transition-colors focus:border-burgundy focus:outline-none";

const labelClass = "text-[10px] uppercase tracking-[0.18em] text-clay";

export default function DeliveryCitiesManager({
  cities,
}: {
  cities: DeliveryCity[];
}) {
  const router = useRouter();

  const [city, setCity] = useState("");
  const [amount, setAmount] = useState("0");
  const [active, setActive] = useState(true);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const reset = () => {
    setCity("");
    setAmount("0");
    setActive(true);
    setEditingId(null);
  };

  const startEdit = (entry: DeliveryCity) => {
    setEditingId(entry.id);
    setCity(entry.city);
    setAmount(String(entry.amount));
    setActive(entry.active);
    setMessage("");
    setError("");
  };

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    setMessage("");
    setError("");

    const cleanCity = city.trim();
    const cleanAmount = Number(amount);

    if (!cleanCity) return setError("Enter a city name.");
    if (!Number.isFinite(cleanAmount) || cleanAmount < 0) {
      return setError("Enter a delivery amount of 0 or more.");
    }

    setSaving(true);
    try {
      const response = await fetch(
        editingId
          ? `/api/admin/delivery-cities/${editingId}`
          : "/api/admin/delivery-cities",
        {
          method: editingId ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            city: cleanCity,
            amount: cleanAmount,
            active,
          }),
        },
      );
      const data = await response.json().catch(() => null);

      if (!response.ok) {
        setError(data?.error ?? "Could not save this city rate.");
        return;
      }

      setMessage(editingId ? "City rate updated." : "City rate added.");
      reset();
      router.refresh();
    } catch {
      setError("Could not save this city rate.");
    } finally {
      setSaving(false);
    }
  };

  const toggle = async (entry: DeliveryCity) => {
    setBusyId(entry.id);
    setError("");
    setMessage("");
    try {
      const response = await fetch(
        `/api/admin/delivery-cities/${entry.id}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ active: !entry.active }),
        },
      );
      const data = await response.json().catch(() => null);
      if (!response.ok) {
        setError(data?.error ?? "Could not update this city rate.");
        return;
      }
      router.refresh();
    } catch {
      setError("Could not update this city rate.");
    } finally {
      setBusyId(null);
    }
  };

  const remove = async (entry: DeliveryCity) => {
    if (!window.confirm(`Remove the delivery rate for ${entry.city}?`)) return;

    setBusyId(entry.id);
    setError("");
    setMessage("");
    try {
      const response = await fetch(
        `/api/admin/delivery-cities/${entry.id}`,
        { method: "DELETE" },
      );
      const data = await response.json().catch(() => null);
      if (!response.ok) {
        setError(data?.error ?? "Could not remove this city rate.");
        return;
      }
      if (editingId === entry.id) reset();
      setMessage("City rate removed.");
      router.refresh();
    } catch {
      setError("Could not remove this city rate.");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <section className="mt-10 border border-line bg-ivory p-5 sm:p-6">
      <div className="flex flex-col gap-2 border-b border-line pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-sans font-medium text-2xl text-ink">City rates</h2>
          <p className="mt-1 max-w-lg text-xs leading-relaxed text-clay">
            Set a delivery fee for each city. Customers pick their city at
            checkout; cities not listed here use the default fee above.
          </p>
        </div>
        <span className="text-[10px] uppercase tracking-[0.16em] text-clay">
          {cities.length} {cities.length === 1 ? "city" : "cities"}
        </span>
      </div>

      <form onSubmit={save} className="mt-5 grid gap-4 sm:grid-cols-12 sm:items-end">
        <label className="block sm:col-span-5">
          <span className={labelClass}>City</span>
          <input
            required
            value={city}
            onChange={(event) => setCity(event.target.value)}
            className={inputClass}
            placeholder="Karachi"
          />
        </label>
        <label className="block sm:col-span-3">
          <span className={labelClass}>Delivery (Rs)</span>
          <input
            required
            type="number"
            min={0}
            step={1}
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
            className={inputClass}
          />
        </label>
        <label className="flex items-center gap-2 pb-3 text-xs text-ink sm:col-span-2">
          <input
            type="checkbox"
            checked={active}
            onChange={(event) => setActive(event.target.checked)}
            className="h-4 w-4 accent-burgundy"
          />
          Active
        </label>
        <div className="flex items-center gap-2 sm:col-span-2">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex flex-1 items-center justify-center gap-1.5 bg-burgundy px-4 py-2.5 text-[10px] uppercase tracking-[0.16em] text-ivory transition-colors hover:bg-burgundy-deep disabled:opacity-50"
          >
            {saving ? (
              <Loader2 size={13} className="animate-spin" />
            ) : editingId ? (
              <Pencil size={12} strokeWidth={1.5} />
            ) : (
              <Plus size={12} strokeWidth={1.5} />
            )}
            {editingId ? "Save" : "Add"}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={reset}
              aria-label="Cancel editing"
              className="border border-line p-2.5 text-clay transition-colors hover:border-burgundy hover:text-burgundy"
            >
              <X size={14} strokeWidth={1.5} />
            </button>
          )}
        </div>
      </form>

      {message && (
        <p className="mt-4 flex items-center gap-2 border border-burgundy/20 bg-burgundy/5 px-4 py-3 text-sm text-burgundy">
          <Check size={14} strokeWidth={2} />
          {message}
        </p>
      )}
      {error && (
        <p className="mt-4 border border-burgundy/20 bg-burgundy/5 px-4 py-3 text-sm text-burgundy">
          {error}
        </p>
      )}

      {cities.length === 0 ? (
        <p className="mt-5 border border-dashed border-line px-4 py-8 text-center text-xs text-clay">
          No city rates yet. Every Pakistani city will use the default fee.
        </p>
      ) : (
        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[520px] border-collapse text-sm">
            <thead>
              <tr className="border-b border-line text-left text-[9px] uppercase tracking-[0.16em] text-clay">
                <th className="py-2 pr-4 font-normal">City</th>
                <th className="py-2 pr-4 font-normal">Delivery</th>
                <th className="py-2 pr-4 font-normal">Status</th>
                <th className="py-2 text-right font-normal">Actions</th>
              </tr>
            </thead>
            <tbody>
              {cities.map((entry) => (
                <tr
                  key={entry.id}
                  className="border-b border-line/70 last:border-0"
                >
                  <td className="py-3 pr-4 text-ink">{entry.city}</td>
                  <td className="py-3 pr-4 text-ink">
                    {entry.amount === 0
                      ? "Complimentary"
                      : formatPrice(entry.amount)}
                  </td>
                  <td className="py-3 pr-4">
                    <span
                      className={`inline-block px-2 py-1 text-[9px] uppercase tracking-[0.14em] ${
                        entry.active
                          ? "bg-burgundy/10 text-burgundy"
                          : "bg-ink/10 text-clay"
                      }`}
                    >
                      {entry.active ? "Active" : "Hidden"}
                    </span>
                  </td>
                  <td className="py-3 text-right">
                    <div className="flex items-center justify-end gap-3 text-[10px] uppercase tracking-[0.14em]">
                      <button
                        type="button"
                        onClick={() => startEdit(entry)}
                        className="text-clay transition-colors hover:text-burgundy"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => void toggle(entry)}
                        disabled={busyId === entry.id}
                        className="text-clay transition-colors hover:text-burgundy disabled:opacity-40"
                      >
                        {busyId === entry.id
                          ? "…"
                          : entry.active
                            ? "Hide"
                            : "Show"}
                      </button>
                      <button
                        type="button"
                        onClick={() => void remove(entry)}
                        disabled={busyId === entry.id}
                        aria-label={`Remove ${entry.city}`}
                        className="text-clay transition-colors hover:text-burgundy disabled:opacity-40"
                      >
                        <Trash2 size={13} strokeWidth={1.5} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
