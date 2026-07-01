"use server";

import { revalidatePath } from "next/cache";
import { and, eq, sql } from "drizzle-orm";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/db";
import { machines, machineProducts, reports } from "@/db/schema";

function today(): string {
  return new Date().toISOString().slice(0, 10);
}

async function markApproved(reportId: number) {
  await db
    .update(reports)
    .set({ status: "approved" })
    .where(eq(reports.id, reportId));
}

function revalidateAll() {
  revalidatePath("/admin/reports");
  revalidatePath("/admin");
  revalidatePath("/");
  revalidatePath("/search");
}

/** 新規自販機の報告を承認 → machines に追加 */
export async function approveNewMachine(formData: FormData) {
  await requireAdmin();
  const reportId = Number(formData.get("reportId"));
  if (!reportId) return;

  const [report] = await db
    .select()
    .from(reports)
    .where(eq(reports.id, reportId));
  if (!report || report.type !== "new_machine" || !report.buildingId) return;

  await db.insert(machines).values({
    buildingId: report.buildingId,
    floorNumber: report.floorNumber ?? 1,
    locationNote: report.locationNote,
    lastVerifiedAt: today(),
  });

  await markApproved(reportId);
  revalidateAll();
}

/** 商品入れ替え/価格変更の報告を承認 → machine_products に反映 */
export async function approveProductChange(formData: FormData) {
  await requireAdmin();
  const reportId = Number(formData.get("reportId"));
  const machineId = Number(formData.get("machineId"));
  const productId = Number(formData.get("productId"));
  const action = String(formData.get("action") ?? "");
  if (!reportId || !machineId || !productId) return;

  const priceRaw = String(formData.get("price") ?? "").trim();
  const price = priceRaw === "" ? null : Number(priceRaw);

  if (action === "removed") {
    await db
      .delete(machineProducts)
      .where(
        and(
          eq(machineProducts.machineId, machineId),
          eq(machineProducts.productId, productId),
        ),
      );
  } else {
    // added / price_change → upsert
    const existing = await db
      .select({ id: machineProducts.id })
      .from(machineProducts)
      .where(
        and(
          eq(machineProducts.machineId, machineId),
          eq(machineProducts.productId, productId),
        ),
      );
    if (existing.length > 0) {
      await db
        .update(machineProducts)
        .set({ price, available: true, updatedAt: sql`CURRENT_TIMESTAMP` })
        .where(eq(machineProducts.id, existing[0].id));
    } else {
      await db
        .insert(machineProducts)
        .values({ machineId, productId, price });
    }
  }

  await db
    .update(machines)
    .set({ lastVerifiedAt: today() })
    .where(eq(machines.id, machineId));

  await markApproved(reportId);
  revalidateAll();
}

/** 報告を却下（理由は任意） */
export async function rejectReport(formData: FormData) {
  await requireAdmin();
  const reportId = Number(formData.get("reportId"));
  if (!reportId) return;
  const adminNote = String(formData.get("adminNote") ?? "").trim() || null;

  await db
    .update(reports)
    .set({ status: "rejected", adminNote })
    .where(eq(reports.id, reportId));

  revalidateAll();
}
