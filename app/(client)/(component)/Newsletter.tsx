"use client";

import { useState } from "react";
import { ArrowRight, Check, Loader2 } from "lucide-react";

export default function Newsletter() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await response.json().catch(() => null);

      if (!response.ok) {
        setError(data?.error ?? "Could not subscribe. Please try again.");
        return;
      }

      setSubmitted(true);
    } catch {
      setError("Could not subscribe. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section id="newsletter" className="bg-burgundy text-ivory">
      <div className="mx-auto grid max-w-[1500px] items-center gap-10 px-5 py-16 sm:px-8 lg:grid-cols-2 lg:gap-20 lg:px-10 lg:py-24">
        <div>
          <p className="text-[10px] uppercase tracking-[0.28em] text-ivory/60">
            The Samyra Circle
          </p>
          <h2 className="mt-4 font-display text-4xl leading-tight lg:text-5xl">
            Early access,
            <br />
            <em className="italic">quietly delivered.</em>
          </h2>
        </div>

        <div>
          {submitted ? (
            <div className="flex items-start gap-4 border-t border-ivory/25 pt-6">
              <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-ivory/15">
                <Check size={16} strokeWidth={1.5} />
              </span>
              <div>
                <p className="font-display text-2xl">You’re on the list.</p>
                <p className="mt-1 text-sm text-ivory/70">
                  Look out for the next collection preview in your inbox.
                </p>
              </div>
            </div>
          ) : (
            <>
              <p className="max-w-md text-sm leading-relaxed text-ivory/80">
                New collections, private sales and styling notes. No noise.
              </p>
              <form
                onSubmit={handleSubmit}
                className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-end"
              >
                <label className="flex-1">
                  <span className="sr-only">Email address</span>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="Your email address"
                    className="w-full border-b border-ivory/40 bg-transparent py-3 text-sm text-ivory placeholder:text-ivory/65 transition-colors focus:border-ivory focus:outline-none"
                  />
                </label>
                <button
                  type="submit"
                  disabled={loading}
                  className="group inline-flex items-center justify-center gap-2 bg-ivory px-8 py-3.5 text-[11px] uppercase tracking-[0.22em] text-burgundy transition-colors hover:bg-white disabled:opacity-60"
                >
                  {loading ? (
                    <Loader2 size={14} className="animate-spin" />
                  ) : (
                    <ArrowRight
                      size={14}
                      strokeWidth={1.5}
                      className="transition-transform duration-300 group-hover:translate-x-1"
                    />
                  )}
                  {loading ? "Joining…" : "Subscribe"}
                </button>
              </form>
              {error && <p className="mt-3 text-xs text-ivory/80">{error}</p>}
              <p className="mt-4 text-[11px] text-ivory/60">
                By subscribing you agree to our privacy policy. Unsubscribe any
                time.
              </p>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
