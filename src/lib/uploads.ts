import "server-only";
import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { v2 as cloudinary } from "cloudinary";

export const MAX_UPLOAD_BYTES = 8 * 1024 * 1024;
export const MAX_FILES = 10;

type Kind = "jpg" | "png" | "webp" | "pdf" | "mp4";
/** Identify a file by its magic bytes — never trust the extension or the browser's MIME type. */
function sniff(buf: Buffer): Kind | null {
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return "jpg";
  if (buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "png";
  if (buf.subarray(0, 4).toString("ascii") === "RIFF" && buf.subarray(8, 12).toString("ascii") === "WEBP") return "webp";
  if (buf.subarray(0, 5).toString("ascii") === "%PDF-") return "pdf";
  if (buf.subarray(4, 8).toString("ascii") === "ftyp") return "mp4";
  return null;
}

export class UploadError extends Error {}

function cloudinaryEnabled() {
  return !!(process.env.CLOUDINARY_URL || (process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET));
}

/**
 * Store an uploaded file. Uses Cloudinary when configured (production),
 * otherwise writes to /public/uploads (local development only).
 */
export async function storeUpload(file: File, folder: string, allow: Kind[] = ["jpg", "png", "webp"], maxBytes = MAX_UPLOAD_BYTES): Promise<{ url: string; publicId: string; kind: Kind }> {
  if (file.size === 0) throw new UploadError("Empty file.");
  if (file.size > maxBytes) throw new UploadError(`Each file must be under ${Math.round(maxBytes / 1024 / 1024)} MB.`);
  const buf = Buffer.from(await file.arrayBuffer());
  const kind = sniff(buf);
  if (!kind || !allow.includes(kind)) throw new UploadError(`Unsupported file type. Allowed: ${allow.join(", ").toUpperCase()}.`);
  const safeFolder = folder.replace(/[^a-z0-9/_-]/gi, "");

  if (cloudinaryEnabled()) {
    if (!process.env.CLOUDINARY_URL) {
      cloudinary.config({ cloud_name: process.env.CLOUDINARY_CLOUD_NAME, api_key: process.env.CLOUDINARY_API_KEY, api_secret: process.env.CLOUDINARY_API_SECRET, secure: true });
    }
    const res = await new Promise<{ secure_url: string; public_id: string }>((resolve, reject) => {
      cloudinary.uploader
        .upload_stream({ folder: `goodchoicecars/${safeFolder}`, resource_type: kind === "pdf" ? "raw" : kind === "mp4" ? "video" : "image" }, (err, r) => (err || !r ? reject(err) : resolve(r)))
        .end(buf);
    });
    return { url: res.secure_url, publicId: res.public_id, kind };
  }

  const dir = path.join(process.cwd(), "public", "uploads", safeFolder);
  await mkdir(dir, { recursive: true });
  const name = `${randomUUID()}.${kind}`;
  await writeFile(path.join(dir, name), buf);
  return { url: `/uploads/${safeFolder}/${name}`, publicId: `${safeFolder}/${name}`, kind };
}

export async function storeImages(files: File[], folder: string): Promise<string[]> {
  const list = files.filter((f) => f && f.size > 0);
  if (list.length > MAX_FILES) throw new UploadError(`Please upload at most ${MAX_FILES} photos.`);
  const out: string[] = [];
  for (const f of list) out.push((await storeUpload(f, folder)).url);
  return out;
}
