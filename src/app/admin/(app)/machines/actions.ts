"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { and, eq, sql } from "drizzle-orm";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/db";
import { machines, machineProducts } from "@/db/schema";

function today(): string {
  return new Date().toISOString().slice(0, 10);
}

function readPayment(formData: FormData) {
  const code = String(formData.get("code") ?? "").trim() || null;
  const acceptsCash = formData.get("acceptsCash") === "on";
  const cashless =
    formData
      .getAll("cashless")
      .map((v) => String(v))
      .filter(Boolean)
      .join(",") || null;
  return { code, acceptsCash, cashless };
}

export async function createMachine(formData: FormData) {
  await requireAdmin();
  const buildingId = Number(formData.get("buildingId"));
  const floorNumber = Number(formData.get("floorNumber"));
  if (!buildingId || !Number.isFinite(floorNumber)) return;
  const locationNote =
    String(formData.get("locationNote") ?? "").trim() || null;
  const lastVerifiedAt =
    String(formData.get("lastVerifiedAt") ?? "").trim() || today();
  const { code, acceptsCash, cashless } = readPayment(formData);

  const [row] = await db
    .insert(machines)
    .values({
      buildingId,
      floorNumber,
      code,
      locationNote,
      acceptsCash,
      cashless,
      lastVerifiedAt,
    })
    .returning({ id: machines.id });

  revalidatePath("/admin/machines");
  revalidatePath("/");
  if (row) redirect(`/admin/machines/${row.id}`);
}

export async function updateMachine(formData: FormData) {
  await requireAdmin();
  const id = Number(formData.get("id"));
  if (!id) return;
  const buildingId = Number(formData.get("buildingId"));
  const floorNumber = Number(formData.get("floorNumber"));
  if (!buildingId || !Number.isFinite(floorNumber)) return;
  const locationNote =
    String(formData.get("locationNote") ?? "").trim() || null;
  const lastVerifiedAt =
    String(formData.get("lastVerifiedAt") ?? "").trim() || null;
  const { code, acceptsCash, cashless } = readPayment(formData);

  await db
    .update(machines)
    .set({
      buildingId,
      floorNumber,
      code,
      locationNote,
      acceptsCash,
      cashless,
      lastVerifiedAt,
    })
    .where(eq(machines.id, id));

  revalidatePath("/admin/machines");
  revalidatePath(`/admin/machines/${id}`);
  revalidatePath("/");
}

export async function deleteMachine(formData: FormData) {
  await requireAdmin();
  const id = Number(formData.get("id"));
  if (!id) return;
  await db.delete(machines).where(eq(machines.id, id));
  revalidatePath("/admin/machines");
  revalidatePath("/");
  redirect("/admin/machines");
}

/** 取扱商品の追加（既存なら価格を更新するupsert） */
export async function addMachineProduct(formData: FormData) {
  await requireAdmin();
  const machineId = Number(formData.get("machineId"));
  const productId = Number(formData.get("productId"));
  if (!machineId || !productId) return;
  const priceRaw = String(formData.get("price") ?? "").trim();
  const price = priceRaw === "" ? null : Number(priceRaw);
  const temperature = String(formData.get("temperature") ?? "").trim() || null;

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
      .set({
        price,
        temperature,
        available: true,
        updatedAt: sql`CURRENT_TIMESTAMP`,
      })
      .where(eq(machineProducts.id, existing[0].id));
  } else {
    await db
      .insert(machineProducts)
      .values({ machineId, productId, price, temperature });
  }

  await db
    .update(machines)
    .set({ lastVerifiedAt: today() })
    .where(eq(machines.id, machineId));

  revalidatePath(`/admin/machines/${machineId}`);
  revalidatePath("/");
  revalidatePath("/search");
}

export async function updateMachineProduct(formData: FormData) {
  await requireAdmin();
  const id = Number(formData.get("id"));
  const machineId = Number(formData.get("machineId"));
  if (!id) return;
  const priceRaw = String(formData.get("price") ?? "").trim();
  const price = priceRaw === "" ? null : Number(priceRaw);
  const temperature = String(formData.get("temperature") ?? "").trim() || null;
  const available = formData.get("available") === "on";

  await db
    .update(machineProducts)
    .set({ price, temperature, available, updatedAt: sql`CURRENT_TIMESTAMP` })
    .where(eq(machineProducts.id, id));

  revalidatePath(`/admin/machines/${machineId}`);
  revalidatePath("/");
  revalidatePath("/search");
}

export async function removeMachineProduct(formData: FormData) {
  await requireAdmin();
  const id = Number(formData.get("id"));
  const machineId = Number(formData.get("machineId"));
  if (!id) return;
  await db.delete(machineProducts).where(eq(machineProducts.id, id));
  revalidatePath(`/admin/machines/${machineId}`);
  revalidatePath("/");
  revalidatePath("/search");
}
