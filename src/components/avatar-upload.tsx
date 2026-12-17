"use client";

import { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import { CameraIcon } from "@/components/icons";

const MAX_DIMENSION = 512;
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

export default function AvatarUpload({
  value,
  onChange,
  name = "photo",
}: {
  /** Current photo as a data URL or public path. */
  value?: string | null;
  onChange: (photo: string | null) => void;
  name?: string;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onDrop = useCallback(
    async (accepted: File[]) => {
      const file = accepted[0];
      if (!file) return;
      setBusy(true);
      setError(null);
      try {
        const resized = await resizeImage(file);
        onChange(resized);
      } catch {
        setError("Couldn't process that image - try a different file.");
      } finally {
        setBusy(false);
      }
    },
    [onChange]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "image/*": [] },
    maxSize: 10 * 1024 * 1024,
    multiple: false,
    disabled: busy,
  });

  return (
    <div className="flex items-center gap-3">
      {value ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={value}
          alt="Profile"
          className="h-14 w-14 rounded-full border border-stone-soft object-cover"
        />
      ) : (
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-sand text-taupe">
          <CameraIcon width={20} height={20} />
        </span>
      )}
      <div>
        <div
          {...getRootProps()}
          className={`cursor-pointer rounded-lg border border-dashed px-3 py-1.5 text-xs font-medium transition-colors ${
            isDragActive
              ? "border-gold bg-gold/10 text-gold-strong"
              : "border-stone-soft bg-white text-taupe hover:border-gold/50 hover:text-ink"
          }`}
        >
          <input {...getInputProps()} name={name} />
          {busy ? "Processing…" : value ? "Change photo" : "Upload photo"}
        </div>
        {value && (
          <button
            type="button"
            onClick={() => onChange(null)}
            className="mt-1 text-xs font-medium text-rose-500 hover:text-rose-600"
          >
            Remove photo
          </button>
        )}
        {error && <p className="mt-1 text-xs text-rose-600">{error}</p>}
      </div>
    </div>
  );
}
