"use server";

import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/db";
import { floorMaps, machines } from "@/db/schema";
import { uploadFloorImage } from "@/lib/blob";

/** フロア図画像を設定（ファイルアップロード or URL指定） */
export async function setFloorImage(formData: FormData) {
  await requireAdmin();
  const floorId = Number(formData.get("floorId"));
  if (!floorId) return;

  const width = Number(formData.get("width")) || null;
  const height = Number(formData.get("height")) || null;
  const urlInput = String(formData.get("imageUrl") ?? "").trim();

  let imageUrl: string | null = urlInput || null;
  try {
    const uploaded = await uploadFloorImage(formData.get("file") as File | null);
    if (uploaded) imageUrl = uploaded;
  } catch {
    // アップロード失敗時はURL入力にフォールバック
  }

  await db
    .update(floorMaps)
    .set({ imageUrl, width, height })
    .where(eq(floorMaps.id, floorId));

  revalidatePath(`/admin/floors/${floorId}`);
  revalidatePath("/");
}

/** フロア図を削除（画像・寸法をクリア） */
export async function clearFloorImage(formData: FormData) {
  await requireAdmin();
  const floorId = Number(formData.get("floorId"));
  if (!floorId) return;
  await db
    .update(floorMaps)
    .set({ imageUrl: null, width: null, height: null })
    .where(eq(floorMaps.id, floorId));
  revalidatePath(`/admin/floors/${floorId}`);
  revalidatePath("/");
}

/** 自販機のフロア図上の座標を更新 */
export async function updateMachinePosition(formData: FormData) {
  await requireAdmin();
  const machineId = Number(formData.get("machineId"));
  const floorId = Number(formData.get("floorId"));
  if (!machineId) return;
  const x = Number(formData.get("x"));
  const y = Number(formData.get("y"));
  if (!Number.isFinite(x) || !Number.isFinite(y)) return;

  await db
    .update(machines)
    .set({ x, y })
    .where(eq(machines.id, machineId));

  revalidatePath(`/admin/floors/${floorId}`);
  revalidatePath("/");
}
