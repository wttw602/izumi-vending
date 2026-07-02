import { sql, relations } from "drizzle-orm";
import {
  integer,
  real,
  sqliteTable,
  text,
  unique,
} from "drizzle-orm/sqlite-core";

// 建物
export const buildings = sqliteTable("buildings", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  note: text("note"),
  // 全体マップ上の座標（俯瞰図用・任意）
  campusX: real("campus_x"),
  campusY: real("campus_y"),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: text("created_at")
    .notNull()
    .default(sql`CURRENT_TIMESTAMP`),
});

// フロアマップ（建物ごと・階ごとの画像）。図面が無い階は image_url = NULL
export const floorMaps = sqliteTable(
  "floor_maps",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    buildingId: integer("building_id")
      .notNull()
      .references(() => buildings.id, { onDelete: "cascade" }),
    floorNumber: integer("floor_number").notNull(),
    imageUrl: text("image_url"),
    width: integer("width"),
    height: integer("height"),
  },
  (t) => [unique().on(t.buildingId, t.floorNumber)],
);

// 自販機
export const machines = sqliteTable("machines", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  buildingId: integer("building_id")
    .notNull()
    .references(() => buildings.id, { onDelete: "cascade" }),
  floorNumber: integer("floor_number").notNull(),
  code: text("code"), // 業者側の管理番号（例: M042）。あれば名前として表示
  locationNote: text("location_note"), // 「エレベーター横」等
  acceptsCash: integer("accepts_cash", { mode: "boolean" })
    .notNull()
    .default(true), // 現金対応
  cashless: text("cashless"), // キャッシュレス種別のCSV（transit,qr,credit,emoney）
  // フロア画像内ピクセル座標（図面ありの場合のみ）
  x: real("x"),
  y: real("y"),
  lastVerifiedAt: text("last_verified_at"), // 最終確認日（鮮度表示用）
  createdAt: text("created_at")
    .notNull()
    .default(sql`CURRENT_TIMESTAMP`),
});

// 飲料
export const products = sqliteTable("products", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  brand: text("brand"),
  category: text("category"), // coffee / tea / water / carbonated / etc
  container: text("container"), // pet / can / bottle / paper / other
  sizeMl: integer("size_ml"), // 内容量(ml)
  imageUrl: text("image_url"),
});

// 飲料カタログ（メーカー公式サイト等から取得した入力補助用マスタ）
// メインの products とはFK連結しない独立テーブル。商品登録フォームのサジェスト元。
export const beverageCatalog = sqliteTable(
  "beverage_catalog",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    source: text("source").notNull(), // メーカーキー（例: cocacola）
    sourceId: text("source_id").notNull(), // ソース内の一意ID
    name: text("name").notNull(),
    brand: text("brand"), // ブランド/シリーズ
    maker: text("maker"), // メーカー名（例: 日本コカ・コーラ）
    category: text("category"), // CATEGORIES の value にマップ済み
    container: text("container"), // CONTAINERS の value（未取得なら NULL）
    sizeMl: integer("size_ml"), // 容量(ml)（未取得なら NULL）
    imageUrl: text("image_url"),
    jan: text("jan"), // JAN/GTIN（未取得なら NULL）
    raw: text("raw"), // 元データJSON（デバッグ/再マップ用）
    fetchedAt: text("fetched_at"), // 取得日時(ISO)
  },
  (t) => [unique().on(t.source, t.sourceId)],
);

// 自販機と商品の中間テーブル
export const machineProducts = sqliteTable(
  "machine_products",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    machineId: integer("machine_id")
      .notNull()
      .references(() => machines.id, { onDelete: "cascade" }),
    productId: integer("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    price: integer("price"), // 自販機ごとに価格が違う場合がある
    temperature: text("temperature"), // cold / hot（つめたい・あたたかい）
    available: integer("available", { mode: "boolean" })
      .notNull()
      .default(true), // 在庫（売り切れ・撤去の一時表現）
    updatedAt: text("updated_at")
      .notNull()
      .default(sql`CURRENT_TIMESTAMP`),
  },
  (t) => [unique().on(t.machineId, t.productId)],
);

// 閲覧者からの報告（承認制）
export const reports = sqliteTable("reports", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  type: text("type").notNull(), // 'new_machine' | 'product_change'
  machineId: integer("machine_id").references(() => machines.id, {
    onDelete: "set null",
  }),
  buildingId: integer("building_id").references(() => buildings.id, {
    onDelete: "set null",
  }),
  floorNumber: integer("floor_number"),
  locationNote: text("location_note"),
  productId: integer("product_id").references(() => products.id, {
    onDelete: "set null",
  }),
  productName: text("product_name"), // マスタに無い商品を報告された場合の自由入力
  action: text("action"), // 'added' | 'removed' | 'price_change'
  price: integer("price"),
  comment: text("comment"),
  photoUrl: text("photo_url"),
  status: text("status").notNull().default("pending"), // 'pending' | 'approved' | 'rejected'
  adminNote: text("admin_note"), // 却下理由など
  reporterIpHash: text("reporter_ip_hash"), // 簡易的な連投防止用
  createdAt: text("created_at")
    .notNull()
    .default(sql`CURRENT_TIMESTAMP`),
});

// ---- リレーション（drizzle query API 用） ----
export const buildingsRelations = relations(buildings, ({ many }) => ({
  floorMaps: many(floorMaps),
  machines: many(machines),
}));

export const floorMapsRelations = relations(floorMaps, ({ one }) => ({
  building: one(buildings, {
    fields: [floorMaps.buildingId],
    references: [buildings.id],
  }),
}));

export const machinesRelations = relations(machines, ({ one, many }) => ({
  building: one(buildings, {
    fields: [machines.buildingId],
    references: [buildings.id],
  }),
  machineProducts: many(machineProducts),
}));

export const productsRelations = relations(products, ({ many }) => ({
  machineProducts: many(machineProducts),
}));

export const machineProductsRelations = relations(
  machineProducts,
  ({ one }) => ({
    machine: one(machines, {
      fields: [machineProducts.machineId],
      references: [machines.id],
    }),
    product: one(products, {
      fields: [machineProducts.productId],
      references: [products.id],
    }),
  }),
);

// ---- 型エクスポート ----
export type Building = typeof buildings.$inferSelect;
export type FloorMap = typeof floorMaps.$inferSelect;
export type Machine = typeof machines.$inferSelect;
export type Product = typeof products.$inferSelect;
export type MachineProduct = typeof machineProducts.$inferSelect;
export type Report = typeof reports.$inferSelect;
export type BeverageCatalogItem = typeof beverageCatalog.$inferSelect;
