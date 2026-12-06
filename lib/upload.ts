import type { SupabaseClient } from "@supabase/supabase-js";
import { MEDIA_BUCKET } from "@/lib/supabase/env";

const MAX_EDGE = 1800;

/** Shrinks big phone photos in the browser before upload so pages stay fast and storage lasts. */
async function compress(file: File): Promise<{ blob: Blob; ext: string; type: string }> {
  if (!file.type.startsWith("image/") || file.type === "image/gif" || file.type === "image/svg+xml") {
    return { blob: file, ext: file.name.split(".").pop()?.toLowerCase() || "bin", type: file.type };
  }
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  const blob: Blob | null = await new Promise((res) => canvas.toBlob(res, "image/webp", 0.86));
  if (!blob) return { blob: file, ext: "jpg", type: file.type };
  return { blob, ext: "webp", type: "image/webp" };
}

export async function uploadImage(db: SupabaseClient, file: File, folder: string): Promise<string> {
  if (!file.type.startsWith("image/")) throw new Error("Please choose an image file.");
  if (file.size > 15 * 1024 * 1024) throw new Error("Image is larger than 15 MB.");
  const { blob, ext, type } = await compress(file);
  const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const { error } = await db.storage.from(MEDIA_BUCKET).upload(path, blob, { contentType: type, cacheControl: "31536000" });
  if (error) throw new Error(error.message);
  return db.storage.from(MEDIA_BUCKET).getPublicUrl(path).data.publicUrl;
}
