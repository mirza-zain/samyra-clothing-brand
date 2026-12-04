"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Loader2, Save } from "lucide-react";
import ImageUploader from "./ImageUploader";

export default function SizeChartForm({
  initial,
}: {
  initial: string | null;
}) {
  const router = useRouter();
  const [images, setImages] = useState<string[]>(initial ? [initial] : []);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setSaved(false);
    setError("");

    try {
      const response = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sizeChartImage: images[0] ?? null }),
      });

      const data = await response.json().catch(() => null);
      if (!response.ok) {
        setError(data?.error ?? "Could not save size chart.");
        return;
      }

      setSaved(true);
      router.refresh();
    } catch {
      setError("Could not save size chart.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <section
      id="size-chart"
      className="mt-8 border border-line bg-ivory p-5 sm:p-6"
    >
      <div className="border-b border-line pb-4">
        <h2 className="font-sans text-xl font-medium text-ink">
          Size chart image
        </h2>
        <p className="mt-1 text-sm text-clay">
          Upload a size chart photo so customers can click &ldquo;Size
          guide&rdquo; on any product page to see measurements before picking a
          size.
        </p>
      </div>

      <form onSubmit={save} className="mt-5 space-y-5">
        <ImageUploader
          label="Size chart photo"
          value={images}
          onChange={(next) => {
            setImages(next);
            setSaved(false);
          }}
          max={1}
          hint="Upload 1 clear image (JPG or PNG) showing your size measurements."
        />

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
            {saving ? "Saving…" : "Save size chart"}
          </button>

          {saved && (
            <span className="inline-flex items-center gap-1.5 text-xs text-burgundy">
              <Check size={14} strokeWidth={2} />
              Saved! Customers can now view this size chart.
            </span>
          )}
        </div>
      </form>
    </section>
  );
}
