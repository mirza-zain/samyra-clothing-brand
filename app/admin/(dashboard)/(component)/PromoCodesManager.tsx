"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Loader2, Pencil, Plus, Trash2, X } from "lucide-react";
import { formatDateTime, formatPrice } from "@/app/lib/format";

export interface PromoCode {
  id: number;
  code: string;
  type: "percentage" | "fixed";
  value: number;
  minAmount: number;
  maxUses: number | null;
  usedCount: number;
  expiresAt: string | null;
  active: boolean;
  expired: boolean;
}

const inputClass =
  "mt-1.5 w-full border border-line bg-paper px-3 py-2.5 text-sm text-ink placeholder:text-clay/50 transition-colors focus:border-burgundy focus:outline-none";

const labelClass = "text-[10px] uppercase tracking-[0.18em] text-clay";

function describeValue(code: PromoCode) {
  return code.type === "fixed"
    ? `${formatPrice(code.value)} off`
    : `${code.value}% off`;
}

export default function PromoCodesManager({
  codes,
}: {
  codes: PromoCode[];
}) {
  const router = useRouter();

  const [editingId, setEditingId] = useState<number | null>(null);
  const [code, setCode] = useState("");
  const [type, setType] = useState<"percentage" | "fixed">("percentage");
  const [value, setValue] = useState("");
  const [minAmount, setMinAmount] = useState("");
  const [maxUses, setMaxUses] = useState("");
  const [expiresAt, setExpiresAt] = useState("");
  const [active, setActive] = useState(true);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const reset = () => {
    setEditingId(null);
    setCode("");
    setType("percentage");
    setValue("");
    setMinAmount("");
    setMaxUses("");
    setExpiresAt("");
    setActive(true);
  };

  const startEdit = (entry: PromoCode) => {
    setEditingId(entry.id);
    setCode(entry.code);
    setType(entry.type);
    setValue(String(entry.value));
    setMinAmount(entry.minAmount > 0 ? String(entry.minAmount) : "");
    setMaxUses(entry.maxUses === null ? "" : String(entry.maxUses));
    setExpiresAt(entry.expiresAt ? entry.expiresAt.slice(0, 10) : "");
    setActive(entry.active);
    setMessage("");
    setError("");
  };

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    setMessage("");
    setError("");

    const cleanCode = code.trim().toUpperCase();
    const cleanValue = Number(value);
    const cleanMin = minAmount.trim() === "" ? 0 : Number(minAmount);

    if (!/^[A-Z0-9][A-Z0-9_-]{1,31}$/.test(cleanCode)) {
      return setError(
        "Use 2–32 characters: letters, numbers, hyphens or underscores.",
      );
    }
    if (!Number.isFinite(cleanValue) || cleanValue <= 0) {
      return setError("Enter a discount value above 0.");
    }
    if (type === "percentage" && cleanValue > 100) {
      return setError("A percentage discount cannot exceed 100.");
    }
    if (!Number.isFinite(cleanMin) || cleanMin < 0) {
      return setError("Enter a valid minimum order amount.");
    }

    setSaving(true);
    try {
      const response = await fetch(
        editingId ? `/api/admin/discounts/${editingId}` : "/api/admin/discounts",
        {
          method: editingId ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            code: cleanCode,
            type,
            value: cleanValue,
            minAmount: cleanMin,
            maxUses: maxUses.trim() === "" ? null : maxUses,
            expiresAt:
              expiresAt.trim() === "" ? null : `${expiresAt}T23:59:59`,
            active,
          }),
        },
      );
      const data = await response.json().catch(() => null);

      if (!response.ok) {
        setError(data?.error ?? "Could not save this promo code.");
        return;
      }

      setMessage(
        editingId ? "Promo code updated." : `Promo code ${cleanCode} created.`,
      );
      reset();
      router.refresh();
    } catch {
      setError("Could not save this promo code.");
    } finally {
      setSaving(false);
    }
  };

  const toggle = async (entry: PromoCode) => {
    setBusyId(entry.id);
    setError("");
    setMessage("");
    try {
      const response = await fetch(`/api/admin/discounts/${entry.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ active: !entry.active }),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok) {
        setError(data?.error ?? "Could not update this promo code.");
        return;
      }
      router.refresh();
    } catch {
      setError("Could not update this promo code.");
    } finally {
      setBusyId(null);
    }
  };

  const remove = async (entry: PromoCode) => {
    if (!window.confirm(`Delete promo code ${entry.code}?`)) return;

    setBusyId(entry.id);
    setError("");
    setMessage("");
    try {
      const response = await fetch(`/api/admin/discounts/${entry.id}`, {
        method: "DELETE",
      });
      const data = await response.json().catch(() => null);
      if (!response.ok) {
        setError(data?.error ?? "Could not delete this promo code.");
        return;
      }
      if (editingId === entry.id) reset();
      setMessage(`Promo code ${entry.code} deleted.`);
      router.refresh();
    } catch {
      setError("Could not delete this promo code.");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="mt-8 grid gap-8 lg:grid-cols-12">
      <section className="border border-line bg-ivory p-5 sm:p-6 lg:col-span-5">
        <div className="flex items-center justify-between border-b border-line pb-4">
          <h2 className="font-sans font-medium text-2xl text-ink">
            {editingId ? "Edit code" : "New code"}
          </h2>
          {editingId && (
            <button
              type="button"
              onClick={reset}
              className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.16em] text-clay transition-colors hover:text-burgundy"
            >
              <X size={12} strokeWidth={1.5} />
              Cancel
            </button>
          )}
        </div>

        <form onSubmit={save} className="mt-5 space-y-4">
          <label className="block">
            <span className={labelClass}>Code</span>
            <input
              required
              value={code}
              onChange={(event) => setCode(event.target.value.toUpperCase())}
              className={inputClass}
              placeholder="EID20"
              autoCapitalize="characters"
            />
          </label>

          <div className="grid grid-cols-2 gap-4">
            <label className="block">
              <span className={labelClass}>Type</span>
              <select
                value={type}
                onChange={(event) =>
                  setType(event.target.value === "fixed" ? "fixed" : "percentage")
                }
                className={inputClass}
              >
                <option value="percentage">Percentage</option>
                <option value="fixed">Fixed amount</option>
              </select>
            </label>
            <label className="block">
              <span className={labelClass}>
                {type === "fixed" ? "Amount (Rs)" : "Percent (%)"}
              </span>
              <input
                required
                type="number"
                min={0}
                max={type === "percentage" ? 100 : undefined}
                step={type === "percentage" ? 0.5 : 1}
                value={value}
                onChange={(event) => setValue(event.target.value)}
                className={inputClass}
                placeholder={type === "percentage" ? "10" : "500"}
              />
            </label>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <label className="block">
              <span className={labelClass}>Min order (Rs)</span>
              <input
                type="number"
                min={0}
                step={1}
                value={minAmount}
                onChange={(event) => setMinAmount(event.target.value)}
                className={inputClass}
                placeholder="0"
              />
            </label>
            <label className="block">
              <span className={labelClass}>Max uses</span>
              <input
                type="number"
                min={1}
                step={1}
                value={maxUses}
                onChange={(event) => setMaxUses(event.target.value)}
                className={inputClass}
                placeholder="Unlimited"
              />
            </label>
          </div>

          <label className="block">
            <span className={labelClass}>Expires on</span>
            <input
              type="date"
              value={expiresAt}
              onChange={(event) => setExpiresAt(event.target.value)}
              className={inputClass}
            />
          </label>

          <label className="flex items-center gap-2 text-xs text-ink">
            <input
              type="checkbox"
              checked={active}
              onChange={(event) => setActive(event.target.checked)}
              className="h-4 w-4 accent-burgundy"
            />
            Code can be used at checkout
          </label>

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
            className="inline-flex w-full items-center justify-center gap-2 bg-burgundy px-6 py-3 text-[10px] uppercase tracking-[0.18em] text-ivory transition-colors hover:bg-burgundy-deep disabled:opacity-50"
          >
            {saving ? (
              <Loader2 size={13} className="animate-spin" />
            ) : editingId ? (
              <Pencil size={13} strokeWidth={1.5} />
            ) : (
              <Plus size={13} strokeWidth={1.5} />
            )}
            {saving ? "Saving…" : editingId ? "Save code" : "Create code"}
          </button>
        </form>
      </section>

      <section className="lg:col-span-7">
        <div className="flex items-end justify-between border-b border-line pb-4">
          <h2 className="font-sans font-medium text-2xl text-ink">All codes</h2>
          <span className="text-[10px] uppercase tracking-[0.16em] text-clay">
            {codes.length} {codes.length === 1 ? "code" : "codes"}
          </span>
        </div>

        {codes.length === 0 ? (
          <p className="mt-5 border border-dashed border-line px-4 py-10 text-center text-xs text-clay">
            No promo codes yet. Create one to offer a discount at checkout.
          </p>
        ) : (
          <ul className="mt-2 divide-y divide-line border-b border-line">
            {codes.map((entry) => {
              const expired = entry.expired;
              const exhausted =
                entry.maxUses !== null && entry.usedCount >= entry.maxUses;
              const usable = entry.active && !expired && !exhausted;

              return (
                <li key={entry.id} className="py-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-sans font-medium text-lg tracking-[0.08em] text-ink">
                          {entry.code}
                        </span>
                        <span
                          className={`px-2 py-0.5 text-[9px] uppercase tracking-[0.14em] ${
                            usable
                              ? "bg-burgundy/10 text-burgundy"
                              : "bg-ink/10 text-clay"
                          }`}
                        >
                          {!entry.active
                            ? "Paused"
                            : expired
                              ? "Expired"
                              : exhausted
                                ? "Used up"
                                : "Active"}
                        </span>
                      </div>
                      <p className="mt-1 text-sm text-ink">
                        {describeValue(entry)}
                        {entry.minAmount > 0 && (
                          <span className="text-clay">
                            {" "}
                            · min {formatPrice(entry.minAmount)}
                          </span>
                        )}
                      </p>
                      <p className="mt-1 text-[11px] text-clay">
                        Used {entry.usedCount}
                        {entry.maxUses !== null ? ` / ${entry.maxUses}` : ""}
                        {entry.expiresAt
                          ? ` · expires ${formatDateTime(entry.expiresAt)}`
                          : " · no expiry"}
                      </p>
                    </div>

                    <div className="flex items-center gap-3 text-[10px] uppercase tracking-[0.14em]">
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
                            ? "Pause"
                            : "Resume"}
                      </button>
                      <button
                        type="button"
                        onClick={() => void remove(entry)}
                        disabled={busyId === entry.id}
                        aria-label={`Delete ${entry.code}`}
                        className="text-clay transition-colors hover:text-burgundy disabled:opacity-40"
                      >
                        <Trash2 size={13} strokeWidth={1.5} />
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
