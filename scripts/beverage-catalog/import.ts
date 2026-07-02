// data/beverage-catalog/*.json を beverage_catalog テーブルへ upsert する。
// 使い方: npm run catalog:import
// （dev は file:local.db、本番は TURSO_* を .env.local で設定）

import { config } from "dotenv";
config({ path: ".env.local" });

import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { db } from "../../src/db/index";
import { beverageCatalog } from "../../src/db/schema";

const DATA_DIR = path.join(process.cwd(), "data", "beverage-catalog");

interface FileRecord {
  source: string;
  sourceId: string;
  name: string;
  brand: string | null;
  maker: string | null;
  category: string | null;
  container: string | null;
  sizeMl: number | null;
  imageUrl: string | null;
  jan: string | null;
  raw: unknown;
  fetchedAt?: string;
}

async function main() {
  let files: string[];
  try {
    files = (await readdir(DATA_DIR)).filter((f) => f.endsWith(".json"));
  } catch {
    console.error(`データが見つかりません: ${DATA_DIR}（先に catalog:scrape を実行）`);
    process.exit(1);
  }

  let total = 0;
  for (const file of files) {
    const raw = await readFile(path.join(DATA_DIR, file), "utf-8");
    const records = JSON.parse(raw) as FileRecord[];

    for (const r of records) {
      const values = {
        source: r.source,
        sourceId: r.sourceId,
        name: r.name,
        brand: r.brand ?? null,
        maker: r.maker ?? null,
        category: r.category ?? null,
        container: r.container ?? null,
        sizeMl: r.sizeMl ?? null,
        imageUrl: r.imageUrl ?? null,
        jan: r.jan ?? null,
        raw: r.raw == null ? null : JSON.stringify(r.raw),
        fetchedAt: r.fetchedAt ?? null,
      };
      await db
        .insert(beverageCatalog)
        .values(values)
        .onConflictDoUpdate({
          target: [beverageCatalog.source, beverageCatalog.sourceId],
          set: {
            name: values.name,
            brand: values.brand,
            maker: values.maker,
            category: values.category,
            container: values.container,
            sizeMl: values.sizeMl,
            imageUrl: values.imageUrl,
            jan: values.jan,
            raw: values.raw,
            fetchedAt: values.fetchedAt,
          },
        });
      total += 1;
    }
    console.log(`${file}: ${records.length}件`);
  }
  console.log(`合計 ${total}件を upsert しました。`);
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
