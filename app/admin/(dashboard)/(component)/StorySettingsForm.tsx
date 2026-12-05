"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Loader2, Save } from "lucide-react";
import type { StoryContent } from "@/app/lib/settings";
import { DEFAULT_STORY_CONTENT } from "@/app/lib/story-content";
import ImageUploader from "./ImageUploader";

export default function StorySettingsForm({
  initial,
}: {
  initial: StoryContent;
}) {
  const router = useRouter();
  const [story, setStory] = useState(initial);
  const [images, setImages] = useState<string[]>(initial.image ? [initial.image] : []);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  const update = (field: keyof Omit<StoryContent, "image">, value: string) => {
    setStory((current) => ({ ...current, [field]: value }));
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
        body: JSON.stringify({
          storyLabel: story.label,
          storyHeading: story.heading,
          storyParagraphOne: story.paragraphOne,
          storyParagraphTwo: story.paragraphTwo,
          storyImage: images[0] ?? null,
        }),
      });

      const data = await response.json().catch(() => null);
      if (!response.ok) {
        setError(data?.error ?? "Could not save the story.");
        return;
      }

      if (data?.story) setStory(data.story as StoryContent);
      setSaved(true);
      router.refresh();
    } catch {
      setError("Could not save the story.");
    } finally {
      setSaving(false);
    }
  };

  const inputClassName =
    "mt-2 w-full border border-line bg-paper px-3 py-2.5 text-sm text-ink placeholder:text-clay/60 focus:border-burgundy focus:outline-none";

  return (
    <section className="mt-8 border border-line bg-ivory p-5 sm:p-6">
      <div className="border-b border-line pb-4">
        <h2 className="font-sans text-xl font-medium text-ink">Homepage story</h2>
        <p className="mt-1 text-sm text-clay">
          Edit the story section shown on the homepage.
        </p>
      </div>

      <form onSubmit={save} className="mt-5 space-y-5">
        <button
          type="button"
          onClick={() => {
            setStory((current) => ({
              ...current,
              label: DEFAULT_STORY_CONTENT.label,
              heading: DEFAULT_STORY_CONTENT.heading,
              paragraphOne: DEFAULT_STORY_CONTENT.paragraphOne,
              paragraphTwo: DEFAULT_STORY_CONTENT.paragraphTwo,
            }));
            setSaved(false);
          }}
          className="text-xs text-burgundy underline underline-offset-4"
        >
          Load SAMYRA story
        </button>

        <label className="block text-[10px] uppercase tracking-[0.18em] text-clay">
          Section label
          <input
            value={story.label}
            onChange={(event) => update("label", event.target.value)}
            className={inputClassName}
            maxLength={100}
          />
        </label>

        <label className="block text-[10px] uppercase tracking-[0.18em] text-clay">
          Heading
          <input
            value={story.heading}
            onChange={(event) => update("heading", event.target.value)}
            className={inputClassName}
            maxLength={180}
          />
        </label>

        <label className="block text-[10px] uppercase tracking-[0.18em] text-clay">
          Story text (part 1)
          <textarea
            value={story.paragraphOne}
            onChange={(event) => update("paragraphOne", event.target.value)}
            className={`${inputClassName} min-h-24 resize-y normal-case tracking-normal`}
            maxLength={2000}
          />
        </label>

        <label className="block text-[10px] uppercase tracking-[0.18em] text-clay">
          Story text (part 2)
          <textarea
            value={story.paragraphTwo}
            onChange={(event) => update("paragraphTwo", event.target.value)}
            className={`${inputClassName} min-h-24 resize-y normal-case tracking-normal`}
            maxLength={2000}
          />
        </label>

        <ImageUploader
          label="Story image"
          value={images}
          onChange={(next) => {
            setImages(next);
            setSaved(false);
          }}
          max={1}
          hint="Upload or select the image displayed beside your story."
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
            {saving ? "Saving…" : "Save story"}
          </button>

          {saved && (
            <span className="inline-flex items-center gap-1.5 text-xs text-burgundy">
              <Check size={14} strokeWidth={2} />
              Story saved.
            </span>
          )}
        </div>
      </form>
    </section>
  );
}