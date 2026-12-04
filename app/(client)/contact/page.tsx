"use client";

import { useState } from "react";
import { Check, Mail, MapPin, Phone } from "lucide-react";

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

export default function ContactPage() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    order: "",
    message: "",
  });
  const [submitted, setSubmitted] = useState(false);

  const update = (key: keyof typeof form) => (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    setForm((current) => ({ ...current, [key]: event.target.value }));
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const subject = encodeURIComponent(
      form.order ? `Website enquiry · ${form.order}` : "Website enquiry",
    );
    const body = encodeURIComponent(
      `${form.message}\n\n— ${form.name}\n${form.email}`,
    );
    window.location.href = `mailto:Samyra.pk@gmail.com?subject=${subject}&body=${body}`;
    setSubmitted(true);
  };

  const inputClass =
    "w-full border-b border-line bg-transparent py-3 text-sm text-ink transition-colors placeholder:text-clay/60 focus:border-burgundy focus:outline-none";

  return (
    <div className="mx-auto max-w-[1500px] px-5 sm:px-8 lg:px-10">
      <header className="border-b border-line py-12 lg:py-16">
        <p className="text-[10px] uppercase tracking-[0.28em] text-clay">
          Contact
        </p>
        <h1 className="mt-3 max-w-2xl font-display text-5xl leading-[1.02] text-ink lg:text-6xl">
          We&apos;d love to
          <br />
          <em className="italic text-burgundy">hear from you.</em>
        </h1>
        <p className="mt-5 max-w-md text-sm leading-relaxed text-clay">
          Questions about a piece, an order or sizing? Our team replies within
          one working day.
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
            Exchange policy: Any product bought from Samyra&apos;s online store
            can be exchanged from the &lsquo;Online Store ONLY&rsquo;, provided it
            is unused and still has the label and tag in their original state. We
            do not offer exchanges unless we deliver the incorrect order or the
            product is faulty. This policy is applicable to local orders. Please
            include your order number so we can help you faster.
          </p>
        </div>

        {/* Form */}
        <div className="lg:col-span-7">
          {submitted ? (
            <div className="border border-line px-8 py-14 text-center">
              <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-burgundy/10 text-burgundy">
                <Check size={20} strokeWidth={1.5} />
              </span>
              <h2 className="mt-5 font-display text-3xl text-ink">
                Almost sent
              </h2>
              <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-clay">
                Your email app should open with the message ready to send to{" "}
                <span className="text-ink">hello@samyra.com</span>. If it
                doesn&apos;t, email us directly and we&apos;ll reply within one
                working day.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSubmitted(false);
                  setForm({ name: "", email: "", order: "", message: "" });
                }}
                className="mt-8 text-[10px] uppercase tracking-[0.2em] text-clay underline decoration-line underline-offset-8 transition-colors hover:text-burgundy"
              >
                Send another message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-7">
              <div className="grid gap-7 sm:grid-cols-2">
                <label className="block">
                  <span className="text-[10px] uppercase tracking-[0.2em] text-clay">
                    Full name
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
                    Email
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
                  Message
                </span>
                <textarea
                  required
                  rows={5}
                  value={form.message}
                  onChange={update("message")}
                  placeholder="How can we help?"
                  className={`${inputClass} resize-none`}
                />
              </label>

              <div className="flex flex-col gap-4 pt-2 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-[11px] text-clay">
                  We reply within one working day.
                </p>
                <button
                  type="submit"
                  className="inline-flex items-center justify-center bg-burgundy px-9 py-4 text-[11px] uppercase tracking-[0.22em] text-ivory transition-colors hover:bg-burgundy-deep"
                >
                  Send message
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
