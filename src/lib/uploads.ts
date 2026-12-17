import fs from "node:fs";
import path from "node:path";

const MAX_IMAGE_BYTES = 3 * 1024 * 1024; // 3 MB per decoded image
const uploadsDir = path.join(process.cwd(), "public", "uploads");

/**
 * Decode a data-URL image and write it to public/uploads. Returns the public
 * path (e.g. /uploads/inq-0.jpg), or null when the payload is invalid or too
 * large. Used by inquiries, resident profiles and member profiles.
 */
export function saveImage(dataUrl: string, name: string): string | null {
  const match = /^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/=]+)$/.exec(
    dataUrl
  );
  if (!match) return null;
  const buf = Buffer.from(match[2], "base64");
  if (buf.byteLength === 0 || buf.byteLength > MAX_IMAGE_BYTES) return null;
  const ext = match[1] === "jpeg" ? "jpg" : match[1];
  fs.mkdirSync(uploadsDir, { recursive: true });
  fs.writeFileSync(path.join(uploadsDir, `${name}.${ext}`), buf);
  return `/uploads/${name}.${ext}`;
}

/** Best-effort removal of a stored upload; missing files are fine. */
export function removeStoredUpload(publicPath: string | null | undefined): void {
  if (!publicPath || !publicPath.startsWith("/uploads/")) return;
  try {
    fs.unlinkSync(path.join(process.cwd(), "public", publicPath));
  } catch {
    // Never fail a delete because a file was already gone.
  }
}
