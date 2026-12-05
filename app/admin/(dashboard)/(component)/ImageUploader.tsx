"use client";

import { useState } from "react";
import Image from "next/image";
import { CldUploadWidget } from "next-cloudinary";
import { ImagePlus, Link2, Upload, X } from "lucide-react";

interface ImageUploaderProps {
  value: string[];
  onChange: (urls: string[] | ((current: string[]) => string[])) => void;
  label?: string;
  max?: number;
  hint?: string;
}

export default function ImageUploader({
  value,
  onChange,
  label = "Images",
  max = 8,
  hint,
}: ImageUploaderProps) {
  const [url, setUrl] = useState("");
  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
  const preset = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;
  const configured = Boolean(cloudName && preset);

  const add = (next: string) => {
    if (!next) return;
    onChange((current) => {
      if (current.includes(next) || current.length >= max) return current;
      return [...current, next];
    });
  };

  const addManual = () => {
    if (!url.trim()) return;
    add(url.trim());
    setUrl("");
  };

  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <span className="text-[10px] uppercase tracking-[0.18em] text-clay">
          {label}
        </span>
        <span className="text-[10px] text-clay">
          {value.length}/{max}
        </span>
      </div>

      <div className="mt-3 flex flex-wrap gap-3">
        {value.map((src) => (
          <div
            key={src}
            className="group relative h-24 w-20 overflow-hidden border border-line bg-blush"
          >
            <Image src={src} alt="" fill sizes="80px" className="object-cover" />
            <button
              type="button"
              onClick={() =>
                onChange((current) => current.filter((entry) => entry !== src))
              }
              aria-label="Remove image"
              className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center bg-ink/70 text-ivory opacity-0 transition-opacity group-hover:opacity-100"
            >
              <X size={11} strokeWidth={2} />
            </button>
          </div>
        ))}

        {configured && value.length < max && (
          <CldUploadWidget
            uploadPreset={preset}
            options={{ multiple: true, maxFiles: max - value.length }}
            onSuccess={(result) => {
              if (typeof result.info !== "string" && result.info?.secure_url) {
                add(result.info.secure_url);
              }
            }}
          >
            {({ open }) => (
              <button
                type="button"
                onClick={() => open()}
                className="flex h-24 w-20 flex-col items-center justify-center gap-1 border border-dashed border-line text-clay transition-colors hover:border-burgundy hover:text-burgundy"
              >
                <Upload size={16} strokeWidth={1.5} />
                <span className="text-[9px] uppercase tracking-[0.14em]">Upload</span>
              </button>
            )}
          </CldUploadWidget>
        )}

        {!configured && value.length < max && (
          <div className="flex h-24 w-20 flex-col items-center justify-center gap-1 border border-dashed border-line text-clay">
            <ImagePlus size={16} strokeWidth={1.5} />
            <span className="px-1 text-center text-[8px] uppercase leading-tight tracking-[0.1em]">
              Paste URL below
            </span>
          </div>
        )}
      </div>

      {hint && <p className="mt-2 text-[11px] leading-relaxed text-clay">{hint}</p>}

      <div className="mt-3 flex items-center gap-2">
        <Link2 size={14} strokeWidth={1.5} className="shrink-0 text-clay" />
        <input
          value={url}
          onChange={(event) => setUrl(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              addManual();
            }
          }}
          placeholder="Paste a Cloudinary image URL"
          className="w-full border-b border-line bg-transparent py-1.5 text-xs text-ink placeholder:text-clay/60 focus:border-burgundy focus:outline-none"
        />
        <button
          type="button"
          onClick={addManual}
          disabled={!url.trim() || value.length >= max}
          className="shrink-0 border border-line px-3 py-1.5 text-[10px] uppercase tracking-[0.14em] text-ink transition-colors hover:border-burgundy hover:text-burgundy disabled:opacity-40"
        >
          Add
        </button>
      </div>

      {!configured && (
        <p className="mt-2 text-[11px] text-clay">
          Cloudinary is not configured — add{" "}
          <code className="text-ink">NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME</code> and{" "}
          <code className="text-ink">NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET</code>{" "}
          to upload files, or paste Cloudinary URLs.
        </p>
      )}
    </div>
  );
}
