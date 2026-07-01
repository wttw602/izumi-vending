"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/db";
import { reports } from "@/db/schema";
import { getClientIpHash, isRateLimited } from "@/lib/rate-limit";
import { uploadReportPhoto } from "@/lib/blob";
import type { ReportState } from "@/lib/report-types";

const RATE_LIMIT_MSG =
  "短時間に多くの報告が送信されています。しばらく時間をおいて再度お試しください。";

export async function submitNewMachineReport(
  _prev: ReportState,
  formData: FormData,
): Promise<ReportState> {
  // ハニーポット（人間には見えない項目。埋まっていたらbotとみなし黙って成功扱い）
  if (String(formData.get("website") ?? "").trim() !== "") {
    return { status: "success", message: "報告ありがとうございます。" };
  }

  const buildingId = Number(formData.get("buildingId"));
  const floorNumber = Number(formData.get("floorNumber"));
  if (!buildingId || !Number.isFinite(floorNumber)) {
    return { status: "error", message: "建物と階を入力してください。" };
  }

  const ipHash = await getClientIpHash();
  if (await isRateLimited(ipHash)) {
    return { status: "rate_limited", message: RATE_LIMIT_MSG };
  }

  const locationNote =
    String(formData.get("locationNote") ?? "").trim() || null;
  const comment = String(formData.get("comment") ?? "").trim() || null;

  let photoUrl: string | null = null;
  try {
    photoUrl = await uploadReportPhoto(formData.get("photo") as File | null);
  } catch {
    // 写真アップロード失敗は報告全体を止めない
    photoUrl = null;
  }

  await db.insert(reports).values({
    type: "new_machine",
    buildingId,
    floorNumber,
    locationNote,
    comment,
    photoUrl,
    reporterIpHash: ipHash,
  });

  revalidatePath("/admin/reports");
  return {
    status: "success",
    message: "報告ありがとうございます。承認後にマップへ反映されます。",
  };
}

export async function submitProductChangeReport(
  _prev: ReportState,
  formData: FormData,
): Promise<ReportState> {
  if (String(formData.get("website") ?? "").trim() !== "") {
    return { status: "success", message: "報告ありがとうございます。" };
  }

  const machineId = Number(formData.get("machineId"));
  const action = String(formData.get("action") ?? "").trim();
  if (!machineId || !["added", "removed", "price_change"].includes(action)) {
    return { status: "error", message: "報告内容を確認してください。" };
  }

  const productIdRaw = String(formData.get("productId") ?? "").trim();
  const productId = productIdRaw ? Number(productIdRaw) : null;
  const productName = String(formData.get("productName") ?? "").trim() || null;
  if (!productId && !productName) {
    return { status: "error", message: "商品を選ぶか、商品名を入力してください。" };
  }

  const ipHash = await getClientIpHash();
  if (await isRateLimited(ipHash)) {
    return { status: "rate_limited", message: RATE_LIMIT_MSG };
  }

  const priceRaw = String(formData.get("price") ?? "").trim();
  const price = priceRaw === "" ? null : Number(priceRaw);
  const comment = String(formData.get("comment") ?? "").trim() || null;

  let photoUrl: string | null = null;
  try {
    photoUrl = await uploadReportPhoto(formData.get("photo") as File | null);
  } catch {
    photoUrl = null;
  }

  await db.insert(reports).values({
    type: "product_change",
    machineId,
    productId,
    productName,
    action,
    price,
    comment,
    photoUrl,
    reporterIpHash: ipHash,
  });

  revalidatePath("/admin/reports");
  return {
    status: "success",
    message: "報告ありがとうございます。承認後にマップへ反映されます。",
  };
}
