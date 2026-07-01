"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { eq, and } from "drizzle-orm";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/db";
import { buildings, floorMaps } from "@/db/schema";
import { slugify } from "@/lib/slug";

async function ensureUniqueSlug(
  base: string,
  excludeId?: number,
): Promise<string> {
  let slug = base;
  let n = 1;
  // 単一管理者運用のため check-then-insert で十分
  while (true) {
    const rows = await db
      .select({ id: buildings.id })
      .from(buildings)
      .where(eq(buildings.slug, slug));
    const conflict = rows.find((r) => r.id !== excludeId);
    if (!conflict) return slug;
    n += 1;
    slug = `${base}-${n}`;
  }
}

export async function createBuilding(formData: FormData) {
  await requireAdmin();
  const name = String(formData.get("name") ?? "").trim();
  if (!name) return;
  const slugInput = String(formData.get("slug") ?? "").trim();
  const slug = await ensureUniqueSlug(
    slugify(slugInput || name, "building"),
  );
  const note = String(formData.get("note") ?? "").trim() || null;
  const sortOrder = Number(formData.get("sortOrder")) || 0;

  await db.insert(buildings).values({ name, slug, note, sortOrder });
  revalidatePath("/admin/buildings");
  revalidatePath("/");
}

export async function updateBuilding(formData: FormData) {
  await requireAdmin();
  const id = Number(formData.get("id"));
  if (!id) return;
  const name = String(formData.get("name") ?? "").trim();
  if (!name) return;
  const slugInput = String(formData.get("slug") ?? "").trim();
  const slug = await ensureUniqueSlug(
    slugify(slugInput || name, "building"),
    id,
  );
  const note = String(formData.get("note") ?? "").trim() || null;
  const sortOrder = Number(formData.get("sortOrder")) || 0;

  await db
    .update(buildings)
    .set({ name, slug, note, sortOrder })
    .where(eq(buildings.id, id));
  revalidatePath("/admin/buildings");
  revalidatePath(`/admin/buildings/${id}`);
  revalidatePath("/");
  redirect("/admin/buildings");
}

export async function deleteBuilding(formData: FormData) {
  await requireAdmin();
  const id = Number(formData.get("id"));
  if (!id) return;
  await db.delete(buildings).where(eq(buildings.id, id));
  revalidatePath("/admin/buildings");
  revalidatePath("/");
}

export async function addFloor(formData: FormData) {
  await requireAdmin();
  const buildingId = Number(formData.get("buildingId"));
  const floorNumber = Number(formData.get("floorNumber"));
  if (!buildingId || !Number.isFinite(floorNumber)) return;

  const existing = await db
    .select({ id: floorMaps.id })
    .from(floorMaps)
    .where(
      and(
        eq(floorMaps.buildingId, buildingId),
        eq(floorMaps.floorNumber, floorNumber),
      ),
    );
  if (existing.length === 0) {
    await db.insert(floorMaps).values({ buildingId, floorNumber });
  }
  revalidatePath(`/admin/buildings/${buildingId}`);
  revalidatePath("/");
}

export async function deleteFloor(formData: FormData) {
  await requireAdmin();
  const id = Number(formData.get("id"));
  const buildingId = Number(formData.get("buildingId"));
  if (!id) return;
  await db.delete(floorMaps).where(eq(floorMaps.id, id));
  revalidatePath(`/admin/buildings/${buildingId}`);
  revalidatePath("/");
}
