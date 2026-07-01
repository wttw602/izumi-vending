"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/db";
import { products } from "@/db/schema";
import { slugify } from "@/lib/slug";

async function ensureUniqueSlug(
  base: string,
  excludeId?: number,
): Promise<string> {
  let slug = base;
  let n = 1;
  while (true) {
    const rows = await db
      .select({ id: products.id })
      .from(products)
      .where(eq(products.slug, slug));
    const conflict = rows.find((r) => r.id !== excludeId);
    if (!conflict) return slug;
    n += 1;
    slug = `${base}-${n}`;
  }
}

function readFields(formData: FormData) {
  const name = String(formData.get("name") ?? "").trim();
  const brand = String(formData.get("brand") ?? "").trim() || null;
  const category = String(formData.get("category") ?? "").trim() || null;
  const container = String(formData.get("container") ?? "").trim() || null;
  const sizeRaw = String(formData.get("sizeMl") ?? "").trim();
  const sizeMl = sizeRaw === "" ? null : Number(sizeRaw);
  const imageUrl = String(formData.get("imageUrl") ?? "").trim() || null;
  const slugInput = String(formData.get("slug") ?? "").trim();
  return { name, brand, category, container, sizeMl, imageUrl, slugInput };
}

export async function createProduct(formData: FormData) {
  await requireAdmin();
  const { name, brand, category, container, sizeMl, imageUrl, slugInput } =
    readFields(formData);
  if (!name) return;
  const slug = await ensureUniqueSlug(slugify(slugInput || name, "product"));
  await db
    .insert(products)
    .values({ name, slug, brand, category, container, sizeMl, imageUrl });
  revalidatePath("/admin/products");
  revalidatePath("/search");
}

export async function updateProduct(formData: FormData) {
  await requireAdmin();
  const id = Number(formData.get("id"));
  if (!id) return;
  const { name, brand, category, container, sizeMl, imageUrl, slugInput } =
    readFields(formData);
  if (!name) return;
  const slug = await ensureUniqueSlug(slugify(slugInput || name, "product"), id);
  await db
    .update(products)
    .set({ name, slug, brand, category, container, sizeMl, imageUrl })
    .where(eq(products.id, id));
  revalidatePath("/admin/products");
  revalidatePath("/search");
  redirect("/admin/products");
}

export async function deleteProduct(formData: FormData) {
  await requireAdmin();
  const id = Number(formData.get("id"));
  if (!id) return;
  await db.delete(products).where(eq(products.id, id));
  revalidatePath("/admin/products");
  revalidatePath("/search");
}
