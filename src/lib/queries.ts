import "server-only";
import { and, asc, count, eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import {
  buildings,
  floorMaps,
  machines,
  machineProducts,
  products,
} from "@/db/schema";
import type { Building } from "@/db/schema";

export type ProductOnMachine = {
  machineProductId: number;
  productId: number;
  name: string;
  brand: string | null;
  category: string | null;
  container: string | null;
  sizeMl: number | null;
  temperature: string | null;
  price: number | null;
  available: boolean;
};

export type MachineWithProducts = {
  id: number;
  buildingId: number;
  floorNumber: number;
  code: string | null;
  locationNote: string | null;
  acceptsCash: boolean;
  cashless: string | null;
  x: number | null;
  y: number | null;
  lastVerifiedAt: string | null;
  products: ProductOnMachine[];
};

/** 建物ごとの自販機台数付き一覧 */
export async function getBuildingsWithCounts(): Promise<
  (Building & { machineCount: number })[]
> {
  const rows = await db
    .select()
    .from(buildings)
    .orderBy(asc(buildings.sortOrder), asc(buildings.name));

  const counts = await db
    .select({ buildingId: machines.buildingId, c: count() })
    .from(machines)
    .groupBy(machines.buildingId);

  const map = new Map(counts.map((c) => [c.buildingId, c.c]));
  return rows.map((b) => ({ ...b, machineCount: map.get(b.id) ?? 0 }));
}

export async function getBuildingBySlug(
  slug: string,
): Promise<Building | undefined> {
  const [row] = await db
    .select()
    .from(buildings)
    .where(eq(buildings.slug, slug));
  return row;
}

export type FloorInfo = {
  floorNumber: number;
  hasImage: boolean;
  imageUrl: string | null;
  width: number | null;
  height: number | null;
};

/** 建物に存在する階の一覧（floor_maps と 自販機のある階を統合） */
export async function getFloorsForBuilding(
  buildingId: number,
): Promise<FloorInfo[]> {
  const [maps, machineFloors] = await Promise.all([
    db.select().from(floorMaps).where(eq(floorMaps.buildingId, buildingId)),
    db
      .selectDistinct({ floorNumber: machines.floorNumber })
      .from(machines)
      .where(eq(machines.buildingId, buildingId)),
  ]);

  const byFloor = new Map<number, FloorInfo>();
  for (const m of maps) {
    byFloor.set(m.floorNumber, {
      floorNumber: m.floorNumber,
      hasImage: !!(m.imageUrl && m.width && m.height),
      imageUrl: m.imageUrl,
      width: m.width,
      height: m.height,
    });
  }
  for (const f of machineFloors) {
    if (!byFloor.has(f.floorNumber)) {
      byFloor.set(f.floorNumber, {
        floorNumber: f.floorNumber,
        hasImage: false,
        imageUrl: null,
        width: null,
        height: null,
      });
    }
  }
  return [...byFloor.values()].sort((a, b) => a.floorNumber - b.floorNumber);
}

/** 建物内の自販機を、取扱商品付きで取得（階でフィルタ可） */
export async function getMachinesWithProducts(
  buildingId: number,
  floorNumber?: number,
): Promise<MachineWithProducts[]> {
  const machineRows = await db
    .select()
    .from(machines)
    .where(
      floorNumber === undefined
        ? eq(machines.buildingId, buildingId)
        : and(
            eq(machines.buildingId, buildingId),
            eq(machines.floorNumber, floorNumber),
          ),
    )
    .orderBy(asc(machines.floorNumber), asc(machines.id));

  return attachProducts(machineRows);
}

export async function getMachineById(
  machineId: number,
): Promise<(MachineWithProducts & { building: Building }) | undefined> {
  const [machine] = await db
    .select()
    .from(machines)
    .where(eq(machines.id, machineId));
  if (!machine) return undefined;
  const [building] = await db
    .select()
    .from(buildings)
    .where(eq(buildings.id, machine.buildingId));
  if (!building) return undefined;
  const [withProducts] = await attachProducts([machine]);
  return { ...withProducts, building };
}

export type SearchRow = {
  machineProductId: number;
  machineId: number;
  productName: string;
  brand: string | null;
  category: string | null;
  container: string | null;
  sizeMl: number | null;
  temperature: string | null;
  price: number | null;
  available: boolean;
  buildingName: string;
  buildingSlug: string;
  floorNumber: number;
  machineCode: string | null;
  locationNote: string | null;
};

/** 飲料視点検索用のフラットな一覧（自販機×商品） */
export async function getSearchRows(): Promise<SearchRow[]> {
  return db
    .select({
      machineProductId: machineProducts.id,
      machineId: machines.id,
      productName: products.name,
      brand: products.brand,
      category: products.category,
      container: products.container,
      sizeMl: products.sizeMl,
      temperature: machineProducts.temperature,
      price: machineProducts.price,
      available: machineProducts.available,
      buildingName: buildings.name,
      buildingSlug: buildings.slug,
      floorNumber: machines.floorNumber,
      machineCode: machines.code,
      locationNote: machines.locationNote,
    })
    .from(machineProducts)
    .innerJoin(products, eq(machineProducts.productId, products.id))
    .innerJoin(machines, eq(machineProducts.machineId, machines.id))
    .innerJoin(buildings, eq(machines.buildingId, buildings.id))
    .orderBy(asc(products.name));
}

/** machines 配列に取扱商品をまとめて付与する */
async function attachProducts(
  machineRows: (typeof machines.$inferSelect)[],
): Promise<MachineWithProducts[]> {
  const ids = machineRows.map((m) => m.id);
  const productRows =
    ids.length === 0
      ? []
      : await db
          .select({
            machineProductId: machineProducts.id,
            machineId: machineProducts.machineId,
            productId: products.id,
            name: products.name,
            brand: products.brand,
            category: products.category,
            container: products.container,
            sizeMl: products.sizeMl,
            temperature: machineProducts.temperature,
            price: machineProducts.price,
            available: machineProducts.available,
          })
          .from(machineProducts)
          .innerJoin(products, eq(machineProducts.productId, products.id))
          .where(inArray(machineProducts.machineId, ids))
          .orderBy(asc(products.name));

  const grouped = new Map<number, ProductOnMachine[]>();
  for (const p of productRows) {
    const list = grouped.get(p.machineId) ?? [];
    list.push({
      machineProductId: p.machineProductId,
      productId: p.productId,
      name: p.name,
      brand: p.brand,
      category: p.category,
      container: p.container,
      sizeMl: p.sizeMl,
      temperature: p.temperature,
      price: p.price,
      available: p.available,
    });
    grouped.set(p.machineId, list);
  }

  return machineRows.map((m) => ({
    id: m.id,
    buildingId: m.buildingId,
    floorNumber: m.floorNumber,
    code: m.code,
    locationNote: m.locationNote,
    acceptsCash: m.acceptsCash,
    cashless: m.cashless,
    x: m.x,
    y: m.y,
    lastVerifiedAt: m.lastVerifiedAt,
    products: grouped.get(m.id) ?? [],
  }));
}
