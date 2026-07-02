// 飲料カタログ・スクレイパの共通型（メーカー別ソースはこの契約を実装する）

/** ソースが取得した生レコード（正規化前）。ソースごとに任意フィールドを持てる */
export interface RawRecord {
  sourceId: string;
  [key: string]: unknown;
}

/** DB(beverage_catalog)へ入れる正規化済みレコード */
export interface CatalogRecord {
  source: string; // メーカーキー（例: cocacola）
  sourceId: string; // ソース内の一意ID
  name: string;
  brand: string | null; // ブランド/シリーズ
  maker: string | null; // メーカー名
  category: string | null; // CATEGORIES の value にマップ済み
  container: string | null; // CONTAINERS の value（未取得は null）
  sizeMl: number | null; // 容量(ml)（未取得は null）
  imageUrl: string | null;
  jan: string | null; // JAN/GTIN（未取得は null）
  raw: unknown; // 元データ（デバッグ/再マップ用）
}

/**
 * メーカー別ソースの契約。
 * 他社を追加する場合は本インターフェイスを実装し registry.ts に登録するだけ。
 */
export interface CatalogSource {
  key: string; // 例: "cocacola"
  label: string; // 例: "日本コカ・コーラ"
  fetchAll(): Promise<RawRecord[]>;
  normalize(raw: RawRecord[]): CatalogRecord[];
}
