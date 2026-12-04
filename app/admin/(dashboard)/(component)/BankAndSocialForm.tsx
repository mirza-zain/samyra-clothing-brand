"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Loader2, Save } from "lucide-react";
import type { StoreContactAndBank } from "@/app/lib/settings";

const inputClass =
  "mt-1.5 w-full border border-line bg-paper px-3 py-2.5 text-sm text-ink placeholder:text-clay/50 focus:border-burgundy focus:outline-none";

const labelClass = "text-[10px] uppercase tracking-[0.18em] text-clay";

export default function BankAndSocialForm({
  initial,
}: {
  initial: StoreContactAndBank;
}) {
  const router = useRouter();
  const [form, setForm] = useState<StoreContactAndBank>(initial);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  const update =
    (key: keyof StoreContactAndBank) =>
    (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setForm((current) => ({ ...current, [key]: event.target.value }));
      setSaved(false);
    };

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setSaved(false);
    setError("");

    try {
      const response = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await response.json().catch(() => null);

      if (!response.ok) {
        setError(data?.error ?? "Could not save details.");
        return;
      }

      setSaved(true);
      router.refresh();
    } catch {
      setError("Could not save details.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <section
      id="bank-social"
      className="mt-8 border border-line bg-ivory p-5 sm:p-6"
    >
      <div className="border-b border-line pb-4">
        <h2 className="font-sans text-xl font-medium text-ink">
          Bank account &amp; social links
        </h2>
        <p className="mt-1 text-sm text-clay">
          Update your bank transfer details shown at checkout and your email /
          social links shown across the website.
        </p>
      </div>

      <form onSubmit={save} className="mt-5 space-y-6">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-burgundy">
            Bank account (for checkout)
          </p>
          <div className="mt-3 grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className={labelClass}>Bank name</span>
              <input
                value={form.bankName}
                onChange={update("bankName")}
                className={inputClass}
                placeholder="Meezan Bank"
              />
            </label>
            <label className="block">
              <span className={labelClass}>Account title</span>
              <input
                value={form.bankAccountTitle}
                onChange={update("bankAccountTitle")}
                className={inputClass}
                placeholder="Samyra"
              />
            </label>
            <label className="block">
              <span className={labelClass}>Account number</span>
              <input
                value={form.bankAccountNumber}
                onChange={update("bankAccountNumber")}
                className={inputClass}
                placeholder="01234567890123"
              />
            </label>
            <label className="block">
              <span className={labelClass}>IBAN</span>
              <input
                value={form.bankIban}
                onChange={update("bankIban")}
                className={inputClass}
                placeholder="PK00MEZN0000000000000000"
              />
            </label>
            <label className="block sm:col-span-2">
              <span className={labelClass}>Payment note</span>
              <textarea
                rows={2}
                value={form.bankNote}
                onChange={update("bankNote")}
                className={`${inputClass} resize-y`}
                placeholder="Please transfer the exact total and upload a screenshot of your receipt."
              />
            </label>
          </div>
        </div>

        <div className="border-t border-line pt-5">
          <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-burgundy">
            Contact &amp; social links
          </p>
          <div className="mt-3 grid gap-4 sm:grid-cols-2">
            <label className="block sm:col-span-2">
              <span className={labelClass}>Contact email</span>
              <input
                type="email"
                value={form.contactEmail}
                onChange={update("contactEmail")}
                className={inputClass}
                placeholder="Samyra.pk@gmail.com"
              />
            </label>
            <label className="block">
              <span className={labelClass}>Instagram handle</span>
              <input
                value={form.instagramHandle}
                onChange={update("instagramHandle")}
                className={inputClass}
                placeholder="@samyraofficial._"
              />
            </label>
            <label className="block">
              <span className={labelClass}>Instagram link</span>
              <input
                type="url"
                value={form.instagramUrl}
                onChange={update("instagramUrl")}
                className={inputClass}
                placeholder="https://instagram.com/samyraofficial._"
              />
            </label>
            <label className="block">
              <span className={labelClass}>Facebook name</span>
              <input
                value={form.facebookLabel}
                onChange={update("facebookLabel")}
                className={inputClass}
                placeholder="Samyra"
              />
            </label>
            <label className="block">
              <span className={labelClass}>Facebook link</span>
              <input
                type="url"
                value={form.facebookUrl}
                onChange={update("facebookUrl")}
                className={inputClass}
                placeholder="https://facebook.com"
              />
            </label>
          </div>
        </div>

        {error && (
          <p className="border border-burgundy/25 bg-burgundy/5 px-3 py-2 text-xs text-burgundy">
            {error}
          </p>
        )}

        <div className="flex items-center gap-4">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 bg-burgundy px-5 py-2.5 text-[10px] uppercase tracking-[0.18em] text-ivory transition-colors hover:bg-burgundy-deep disabled:opacity-50"
          >
            {saving ? (
              <Loader2 size={13} className="animate-spin" />
            ) : (
              <Save size={13} strokeWidth={1.5} />
            )}
            {saving ? "Saving…" : "Save bank & social links"}
          </button>

          {saved && (
            <span className="inline-flex items-center gap-1.5 text-xs text-burgundy">
              <Check size={14} strokeWidth={2} />
              Saved! Updated across the website.
            </span>
          )}
        </div>
      </form>
    </section>
  );
}
