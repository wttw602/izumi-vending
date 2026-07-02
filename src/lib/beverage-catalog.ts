import "server-only";
import { like, or } from "drizzle-orm";
import { db } from "@/db";
import { beverageCatalog } from "@/db/schema";

// 商品登録フォームのオートコンプリートで使う候補。
// products のフォーム項目に対応する項目だけを返す。
export interface BeverageSuggestion {
  name: string;
  brand: string | null;
  maker: string | null;
  category: string | null; // CATEGORIES の value
  container: string | null; // CONTAINERS の value
  sizeMl: number | null;
  imageUrl: string | null;
}

/** 名前・ブランドの部分一致で飲料カタログを検索する（入力補助用） */
export async function getBeverageSuggestions(
  query: string,
  limit = 8,
): Promise<BeverageSuggestion[]> {
  const q = query.trim();
  if (q.length < 1) return [];
  const pattern = `%${q}%`;

  return db
    .select({
      name: beverageCatalog.name,
      brand: beverageCatalog.brand,
      maker: beverageCatalog.maker,
      category: beverageCatalog.category,
      container: beverageCatalog.container,
      sizeMl: beverageCatalog.sizeMl,
      imageUrl: beverageCatalog.imageUrl,
    })
    .from(beverageCatalog)
    .where(
      or(like(beverageCatalog.name, pattern), like(beverageCatalog.brand, pattern)),
    )
    .limit(limit);
}
