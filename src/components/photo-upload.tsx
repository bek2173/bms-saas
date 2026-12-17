"use client";

import { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import { MAX_INQUIRY_PHOTOS } from "@/lib/types";
import { CameraIcon } from "@/components/icons";

const MAX_DIMENSION = 1024;
const JPEG_QUALITY = 0.8;

function resizeImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, MAX_DIMENSION / Math.max(img.width, img.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext("2d");
        if (!ctx) return reject(new Error("Canvas not supported"));
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", JPEG_QUALITY));
      };
      img.onerror = () => reject(new Error("Could not read image"));
      img.src = reader.result as string;
    };
    reader.onerror = () => reject(new Error("Could not read file"));
    reader.readAsDataURL(file);
  });
}

export default function PhotoUpload({
  photos,
  onChange,
}: {
  photos: string[];
  onChange: (photos: string[]) => void;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const slotsLeft = MAX_INQUIRY_PHOTOS - photos.length;

  const onDrop = useCallback(
    async (accepted: File[]) => {
      setBusy(true);
      setError(null);
      try {
        const room = MAX_INQUIRY_PHOTOS - photos.length;
        const toAdd = accepted.slice(0, room);
        const resized = await Promise.all(toAdd.map(resizeImage));
        onChange([...photos, ...resized]);
      } catch {
        setError("Couldn't process one of those images - try a different file.");
      } finally {
        setBusy(false);
      }
    },
    [photos, onChange]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "image/*": [] },
    maxSize: 10 * 1024 * 1024,
    disabled: busy || slotsLeft <= 0,
  });

  return (
    <div>
      <div
        {...getRootProps()}
        className={`cursor-pointer rounded-xl border-2 border-dashed p-4 text-center transition-colors ${
          isDragActive
            ? "border-gold bg-gold/10"
            : "border-stone-soft bg-sand/60 hover:border-gold/50 hover:bg-gold/5"
        } ${slotsLeft <= 0 ? "pointer-events-none opacity-50" : ""}`}
      >
        <input {...getInputProps()} />
        <CameraIcon
          width={26}
          height={26}
          className="mx-auto text-gold-strong"
        />
        <p className="mt-1 text-sm font-medium text-ink/80">
          {isDragActive
            ? "Drop the photos here…"
            : busy
              ? "Processing photos…"
              : "Add photos (optional)"}
        </p>
        <p className="mt-0.5 text-xs text-taupe/70">
          {slotsLeft > 0
            ? `Drag & drop or click to attach - up to ${slotsLeft} more image${slotsLeft > 1 ? "s" : ""}`
            : "Maximum photos reached"}
        </p>
      </div>

      {error && <p className="mt-2 text-sm text-rose-600">{error}</p>}

      {photos.length > 0 && (
        <ul className="mt-3 grid grid-cols-4 gap-2 sm:grid-cols-6">
          {photos.map((src, i) => (
            <li key={i} className="group relative">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={src}
                alt={`Attached photo ${i + 1}`}
                className="h-16 w-full rounded-lg border border-stone-soft object-cover"
              />
              <button
                type="button"
                onClick={() => onChange(photos.filter((_, j) => j !== i))}
                className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-ink text-[10px] text-white opacity-0 shadow transition-opacity group-hover:opacity-100"
                title="Remove photo"
              >
                ×
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
