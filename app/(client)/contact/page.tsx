"use client";

import { useState } from "react";
import { Check, Loader2, Mail, MapPin, Phone } from "lucide-react";

const details = [
  {
    icon: Mail,
    label: "Email",
    value: "Samyra.pk@gmail.com",
    href: "mailto:Samyra.pk@gmail.com",
  },
  {
    icon: Phone,
    label: "Instagram",
    value: "@samyraofficial._",
    href: "https://instagram.com/samyraofficial._",
  },
  {
    icon: MapPin,
    label: "Studio",
    value: "Karachi, Pakistan · Delivering Worldwide",
  },
];

const INQUIRY_TYPES = [
  { value: "custom_order", label: "Custom order" },
  { value: "order_enquiry", label: "Order enquiry" },
  { value: "general", label: "General question" },
];

export default function ContactPage() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    inquiryType: "custom_order",
    order: "",
    message: "",
  });
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const update =
    (key: keyof typeof form) =>
    (
      event: React.ChangeEvent<
        HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
      >,
    ) => {
      setForm((current) => ({ ...current, [key]: event.target.value }));
    };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name,
          email: form.email,
          phone: form.phone,
          inquiryType: form.inquiryType,
          orderNumber: form.order,
          message: form.message,
        }),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok) {
        setError(data?.error ?? "Could not send your message. Please try again.");
        return;
      }
      setSubmitted(true);
    } catch {
      setError("Could not send your message. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass =
    "mt-1.5 w-full rounded-sm border border-line bg-white/60 px-3.5 py-2.5 text-sm text-ink placeholder:text-clay/60 transition-colors focus:border-burgundy focus:bg-white/90 focus:outline-none";

  return (
    <div className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-10">
      <header className="border-b border-line py-12 lg:py-16">
        <p className="text-[10px] uppercase tracking-[0.28em] text-burgundy/80">
          Contact &amp; Custom Orders
        </p>
        <h1 className="mt-3 max-w-2xl font-display text-5xl leading-[1.02] text-ink lg:text-6xl">
          We&apos;d love to
          <br />
          <em className="italic text-burgundy">hear from you.</em>
        </h1>
        <p className="mt-5 max-w-md text-sm leading-relaxed text-clay">
          Request a custom order, ask about sizing, or reach out regarding an
          existing order. Our team replies within one working day.
        </p>
      </header>

      <div className="grid gap-14 py-14 lg:grid-cols-12 lg:gap-20 lg:py-20">
        {/* Details */}
        <div className="lg:col-span-5">
          <ul className="divide-y divide-line border-y border-line">
            {details.map((detail) => (
              <li key={detail.label} className="flex items-start gap-4 py-5">
                <detail.icon
                  size={16}
                  strokeWidth={1.5}
                  className="mt-0.5 shrink-0 text-gold"
                />
                <div>
                  <p className="text-[10px] uppercase tracking-[0.2em] text-clay">
                    {detail.label}
                  </p>
                  {detail.href ? (
                    <a
                      href={detail.href}
                      target={detail.href.startsWith("http") ? "_blank" : undefined}
                      rel={
                        detail.href.startsWith("http")
                          ? "noopener noreferrer"
                          : undefined
                      }
                      className="mt-1 block text-sm text-ink transition-colors hover:text-burgundy"
                    >
                      {detail.value}
                    </a>
                  ) : (
                    <p className="mt-1 text-sm text-ink">{detail.value}</p>
                  )}
                </div>
              </li>
            ))}
          </ul>

          <div className="mt-8">
            <p className="text-[10px] uppercase tracking-[0.2em] text-clay">
              Studio hours
            </p>
            <p className="mt-2 text-sm leading-relaxed text-ink">
              Monday – Saturday
              <br />
              9:00 AM – 5:30 PM PKT
            </p>
          </div>

          <p className="mt-8 max-w-xs text-xs leading-relaxed text-clay">
            Exchange note: If you need an exchange, please contact us within 24
            hours of delivery with your order number and photos.
          </p>
        </div>

        {/* Form */}
        <div className="lg:col-span-7">
          {submitted ? (
            <div className="border border-line bg-paper px-8 py-14 text-center">
              <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-burgundy/10 text-burgundy">
                <Check size={20} strokeWidth={1.5} />
              </span>
              <h2 className="mt-5 font-display text-3xl text-ink">
                Message received
              </h2>
              <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-clay">
                Thank you for reaching out. Our team has received your details
                and will reply within one working day.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSubmitted(false);
                  setForm({
                    name: "",
                    email: "",
                    phone: "",
                    inquiryType: "custom_order",
                    order: "",
                    message: "",
                  });
                }}
                className="mt-8 text-[10px] uppercase tracking-[0.2em] text-clay underline decoration-line underline-offset-8 transition-colors hover:text-burgundy"
              >
                Send another message
              </button>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="space-y-6 border border-line bg-paper/70 p-6 sm:p-8"
            >
              <div className="grid gap-6 sm:grid-cols-2">
                <label className="block">
                  <span className="text-[10px] uppercase tracking-[0.2em] text-clay">
                    Full name <span className="text-burgundy">*</span>
                  </span>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={update("name")}
                    placeholder="Your name"
                    className={inputClass}
                  />
                </label>
                <label className="block">
                  <span className="text-[10px] uppercase tracking-[0.2em] text-clay">
                    Email <span className="text-burgundy">*</span>
                  </span>
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={update("email")}
                    placeholder="you@example.com"
                    className={inputClass}
                  />
                </label>
              </div>

              <div className="grid gap-6 sm:grid-cols-2">
                <label className="block">
                  <span className="text-[10px] uppercase tracking-[0.2em] text-clay">
                    What is this about?
                  </span>
                  <select
                    value={form.inquiryType}
                    onChange={update("inquiryType")}
                    className={inputClass}
                  >
                    {INQUIRY_TYPES.map((type) => (
                      <option key={type.value} value={type.value}>
                        {type.label}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="block">
                  <span className="text-[10px] uppercase tracking-[0.2em] text-clay">
                    Phone / WhatsApp <span className="normal-case">(optional)</span>
                  </span>
                  <input
                    type="tel"
                    value={form.phone}
                    onChange={update("phone")}
                    placeholder="+92 300 1234567"
                    className={inputClass}
                  />
                </label>
              </div>

              <label className="block">
                <span className="text-[10px] uppercase tracking-[0.2em] text-clay">
                  Order number <span className="normal-case">(optional)</span>
                </span>
                <input
                  type="text"
                  value={form.order}
                  onChange={update("order")}
                  placeholder="SAMY-1234"
                  className={inputClass}
                />
              </label>

              <label className="block">
                <span className="text-[10px] uppercase tracking-[0.2em] text-clay">
                  Message / Custom order details <span className="text-burgundy">*</span>
                </span>
                <textarea
                  required
                  rows={5}
                  value={form.message}
                  onChange={update("message")}
                  placeholder="Share the piece name, custom measurements/size, or your order question…"
                  className={`${inputClass} resize-y`}
                />
              </label>

              {error && (
                <p className="border border-burgundy/25 bg-burgundy/5 px-3 py-2 text-xs text-burgundy">
                  {error}
                </p>
              )}

              <div className="flex flex-col gap-4 pt-2 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-[11px] text-clay">
                  We reply within one working day.
                </p>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center justify-center gap-2 bg-burgundy px-9 py-4 text-[11px] uppercase tracking-[0.22em] text-ivory transition-colors hover:bg-burgundy-deep disabled:opacity-60"
                >
                  {submitting && <Loader2 size={14} className="animate-spin" />}
                  {submitting ? "Sending…" : "Send message"}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
