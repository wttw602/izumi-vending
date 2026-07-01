import "server-only";
import { put } from "@vercel/blob";

const MAX_BYTES = 8 * 1024 * 1024; // 8MB

/**
 * 報告写真をVercel Blobにアップロードして公開URLを返す。
 * - ファイルが無い/画像でない場合は null
 * - BLOB_READ_WRITE_TOKEN 未設定（開発中など）は null（写真なしで報告は成立させる）
 */
export async function uploadReportPhoto(
  file: File | null,
): Promise<string | null> {
  if (!file || file.size === 0) return null;
  if (!file.type.startsWith("image/")) return null;
  if (file.size > MAX_BYTES) return null;
  if (!process.env.BLOB_READ_WRITE_TOKEN) return null;

  const ext = file.name.includes(".") ? file.name.split(".").pop() : "jpg";
  const key = `reports/${Date.now()}-${Math.random()
    .toString(36)
    .slice(2, 8)}.${ext}`;
  const blob = await put(key, file, { access: "public" });
  return blob.url;
}

/** フロア図画像をVercel Blobにアップロード。トークン未設定なら null。 */
export async function uploadFloorImage(
  file: File | null,
): Promise<string | null> {
  if (!file || file.size === 0) return null;
  if (!file.type.startsWith("image/")) return null;
  if (file.size > MAX_BYTES) return null;
  if (!process.env.BLOB_READ_WRITE_TOKEN) return null;

  const ext = file.name.includes(".") ? file.name.split(".").pop() : "png";
  const key = `floors/${Date.now()}-${Math.random()
    .toString(36)
    .slice(2, 8)}.${ext}`;
  const blob = await put(key, file, { access: "public" });
  return blob.url;
}
