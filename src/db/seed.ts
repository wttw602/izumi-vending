import { config } from "dotenv";
config({ path: ".env.local" });

import { db } from "./index";
import {
  buildings,
  floorMaps,
  machines,
  products,
  machineProducts,
} from "./schema";

async function main() {
  console.log("Seeding dev data (明治大学和泉キャンパス) ...");

  // 既存データをクリア（開発用）
  await db.delete(machineProducts);
  await db.delete(machines);
  await db.delete(floorMaps);
  await db.delete(products);
  await db.delete(buildings);

  // 建物（明治大学和泉キャンパス）
  const buildingDefs = [
    { slug: "media", name: "メディア棟", sortOrder: 1 },
    { slug: "ls", name: "LS（和泉ラーニングスクエア）", sortOrder: 2 },
    { slug: "cafeteria", name: "食堂", sortOrder: 3 },
    { slug: "library", name: "図書館", sortOrder: 4 },
    { slug: "student-hall", name: "学生会館", sortOrder: 5 },
    { slug: "gym", name: "体育館", sortOrder: 6 },
    { slug: "other", name: "その他", note: "上記以外の設置場所", sortOrder: 7 },
  ];
  const buildingIds = await db
    .insert(buildings)
    .values(buildingDefs)
    .returning({ id: buildings.id, slug: buildings.slug })
    .then((rows) => new Map(rows.map((r) => [r.slug, r.id])));

  const media = buildingIds.get("media")!;
  const ls = buildingIds.get("ls")!;
  const cafeteria = buildingIds.get("cafeteria")!;
  const library = buildingIds.get("library")!;

  // フロアマップ（図面はまだ無いので image_url は NULL）
  await db.insert(floorMaps).values([
    { buildingId: media, floorNumber: 1 },
    { buildingId: media, floorNumber: 2 },
    { buildingId: ls, floorNumber: 1 },
    { buildingId: cafeteria, floorNumber: 1 },
    { buildingId: library, floorNumber: 1 },
  ]);

  // 飲料
  const [pTea, pCoffee, pWater, pCola, pSports] = await db
    .insert(products)
    .values([
      { slug: "iyemon", name: "伊右衛門", brand: "サントリー", category: "tea" },
      {
        slug: "boss-cafe",
        name: "BOSS 微糖",
        brand: "サントリー",
        category: "coffee",
      },
      {
        slug: "iroha-water",
        name: "い・ろ・は・す",
        brand: "コカ・コーラ",
        category: "water",
      },
      {
        slug: "coca-cola",
        name: "コカ・コーラ",
        brand: "コカ・コーラ",
        category: "carbonated",
      },
      {
        slug: "pocari",
        name: "ポカリスエット",
        brand: "大塚製薬",
        category: "sports",
      },
    ])
    .returning({ id: products.id })
    .then((rows) => rows.map((r) => r.id));

  // 自販機（サンプル）
  const [m1, m2, m3] = await db
    .insert(machines)
    .values([
      {
        buildingId: media,
        floorNumber: 1,
        locationNote: "1F 入口の自動ドア横",
        lastVerifiedAt: "2026-06-28",
      },
      {
        buildingId: cafeteria,
        floorNumber: 1,
        locationNote: "食堂レジ横",
        lastVerifiedAt: "2026-06-27",
      },
      {
        buildingId: library,
        floorNumber: 1,
        locationNote: "図書館エントランス",
        lastVerifiedAt: "2026-06-25",
      },
    ])
    .returning({ id: machines.id })
    .then((rows) => rows.map((r) => r.id));

  // 中間テーブル（取扱商品・価格）
  await db.insert(machineProducts).values([
    { machineId: m1, productId: pWater, price: 130 },
    { machineId: m1, productId: pCoffee, price: 140 },
    { machineId: m1, productId: pCola, price: 160 },
    { machineId: m2, productId: pTea, price: 120 },
    { machineId: m2, productId: pSports, price: 150 },
    { machineId: m3, productId: pWater, price: 120 },
    { machineId: m3, productId: pCoffee, price: 130 },
  ]);

  console.log("Seed complete.");
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
