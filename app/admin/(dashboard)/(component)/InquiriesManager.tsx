"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, Loader2, Mail, Trash2, X } from "lucide-react";

export interface InquiryItem {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  inquiryType: string;
  orderNumber: string | null;
  message: string;
  createdAt: string;
}

const TYPE_LABELS: Record<string, string> = {
  custom_order: "Custom order",
  order_enquiry: "Order enquiry",
  general: "General",
};

export default function InquiriesManager({
  initial,
}: {
  initial: InquiryItem[];
}) {
  const router = useRouter();
  const [items, setItems] = useState<InquiryItem[]>(initial);
  const [selected, setSelected] = useState<InquiryItem | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [error, setError] = useState("");

  const remove = async (item: InquiryItem) => {
    if (!window.confirm(`Delete message from ${item.name}? This cannot be undone.`)) {
      return;
    }

    setDeletingId(item.id);
    setError("");
    try {
      const response = await fetch(`/api/admin/inquiries/${item.id}`, {
        method: "DELETE",
      });
      const data = await response.json().catch(() => null);
      if (!response.ok) {
        setError(data?.error ?? "Could not delete message.");
        return;
      }

      setItems((current) => current.filter((entry) => entry.id !== item.id));
      if (selected?.id === item.id) setSelected(null);
      router.refresh();
    } catch {
      setError("Could not delete message.");
    } finally {
      setDeletingId(null);
    }
  };

  if (items.length === 0) {
    return (
      <div className="mt-10 border border-dashed border-line px-6 py-20 text-center">
        <p className="font-sans text-2xl font-medium text-ink">
          No messages yet
        </p>
        <p className="mt-2 text-sm text-clay">
          When customers submit the Contact or Custom Order form, their details
          will appear here.
        </p>
      </div>
    );
  }

  return (
    <>
      {error && (
        <p className="mt-6 border border-burgundy/25 bg-burgundy/5 px-4 py-3 text-xs text-burgundy">
          {error}
        </p>
      )}

      <ul className="mt-8 divide-y divide-line border-y border-line bg-ivory">
        {items.map((item) => (
          <li
            key={item.id}
            className="flex flex-col gap-4 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2.5">
                <p className="font-sans text-base font-medium text-ink">
                  {item.name}
                </p>
                <span className="bg-burgundy/10 px-2 py-0.5 text-[9px] uppercase tracking-[0.14em] text-burgundy">
                  {TYPE_LABELS[item.inquiryType] ?? item.inquiryType}
                </span>
                {item.orderNumber && (
                  <span className="bg-line/60 px-2 py-0.5 text-[9px] uppercase tracking-[0.14em] text-ink">
                    Order: {item.orderNumber}
                  </span>
                )}
              </div>
              <p className="mt-1 truncate text-xs text-clay">
                {item.email}
                {item.phone ? ` · ${item.phone}` : ""} · {item.createdAt}
              </p>
              <p className="mt-1.5 line-clamp-1 text-sm text-ink/80">
                {item.message}
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={() => setSelected(item)}
                className="inline-flex items-center gap-1.5 border border-line bg-paper px-3.5 py-2 text-[10px] uppercase tracking-[0.16em] text-ink transition-colors hover:border-burgundy hover:text-burgundy"
              >
                <Eye size={13} strokeWidth={1.5} />
                View
              </button>
              <button
                type="button"
                onClick={() => void remove(item)}
                disabled={deletingId === item.id}
                className="inline-flex items-center gap-1.5 border border-line px-3.5 py-2 text-[10px] uppercase tracking-[0.16em] text-clay transition-colors hover:border-burgundy hover:text-burgundy disabled:opacity-50"
              >
                {deletingId === item.id ? (
                  <Loader2 size={13} className="animate-spin" />
                ) : (
                  <Trash2 size={13} strokeWidth={1.5} />
                )}
                Delete
              </button>
            </div>
          </li>
        ))}
      </ul>

      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label="Message details"
        >
          <button
            type="button"
            aria-label="Close message"
            onClick={() => setSelected(null)}
            className="absolute inset-0 bg-ink/55 backdrop-blur-sm"
          />
          <div className="relative z-10 w-full max-w-xl border border-line bg-ivory p-5 sm:p-7">
            <div className="flex items-start justify-between gap-4 border-b border-line pb-4">
              <div>
                <span className="bg-burgundy/10 px-2.5 py-1 text-[10px] uppercase tracking-[0.14em] text-burgundy">
                  {TYPE_LABELS[selected.inquiryType] ?? selected.inquiryType}
                </span>
                <h2 className="mt-2 font-sans text-2xl font-medium text-ink">
                  {selected.name}
                </h2>
                <p className="mt-1 text-xs text-clay">{selected.createdAt}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Close"
                className="flex h-8 w-8 items-center justify-center text-clay transition-colors hover:text-burgundy"
              >
                <X size={18} strokeWidth={1.5} />
              </button>
            </div>

            <dl className="mt-4 grid gap-3 border-b border-line pb-4 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-[10px] uppercase tracking-[0.16em] text-clay">
                  Email
                </dt>
                <dd className="mt-0.5 text-ink">{selected.email}</dd>
              </div>
              <div>
                <dt className="text-[10px] uppercase tracking-[0.16em] text-clay">
                  Phone / WhatsApp
                </dt>
                <dd className="mt-0.5 text-ink">{selected.phone ?? "—"}</dd>
              </div>
              {selected.orderNumber && (
                <div className="sm:col-span-2">
                  <dt className="text-[10px] uppercase tracking-[0.16em] text-clay">
                    Order number
                  </dt>
                  <dd className="mt-0.5 font-medium text-ink">
                    {selected.orderNumber}
                  </dd>
                </div>
              )}
            </dl>

            <div className="mt-4">
              <p className="text-[10px] uppercase tracking-[0.16em] text-clay">
                Message
              </p>
              <div className="mt-2 max-h-60 overflow-y-auto border border-line bg-paper p-4">
                <p className="whitespace-pre-wrap text-sm leading-relaxed text-ink">
                  {selected.message}
                </p>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
              <a
                href={`mailto:${selected.email}?subject=${encodeURIComponent(
                  selected.orderNumber
                    ? `Re: Samyra Order ${selected.orderNumber}`
                    : "Re: Your Samyra Inquiry",
                )}`}
                className="inline-flex items-center gap-2 bg-burgundy px-5 py-2.5 text-[10px] uppercase tracking-[0.18em] text-ivory transition-colors hover:bg-burgundy-deep"
              >
                <Mail size={13} strokeWidth={1.5} />
                Reply by email
              </a>

              <button
                type="button"
                onClick={() => void remove(selected)}
                disabled={deletingId === selected.id}
                className="inline-flex items-center gap-1.5 border border-line px-4 py-2.5 text-[10px] uppercase tracking-[0.16em] text-clay transition-colors hover:border-burgundy hover:text-burgundy disabled:opacity-50"
              >
                {deletingId === selected.id ? (
                  <Loader2 size={13} className="animate-spin" />
                ) : (
                  <Trash2 size={13} strokeWidth={1.5} />
                )}
                Delete message
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
