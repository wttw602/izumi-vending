// 全ソースを実行し、data/beverage-catalog/<key>.json に正規化済みレコードを書き出す。
// 使い方: npm run catalog:scrape
// DB接続は不要（HTTP取得→JSON出力のみ）。

import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { sources } from "./registry";

const OUT_DIR = path.join(process.cwd(), "data", "beverage-catalog");

async function main() {
  await mkdir(OUT_DIR, { recursive: true });
  const fetchedAt = new Date().toISOString();

  for (const source of sources) {
    process.stdout.write(`[${source.key}] 取得中... `);
    try {
      const raw = await source.fetchAll();
      const records = source.normalize(raw).map((r) => ({ ...r, fetchedAt }));
      const outPath = path.join(OUT_DIR, `${source.key}.json`);
      await writeFile(outPath, JSON.stringify(records, null, 2) + "\n", "utf-8");
      console.log(`${records.length}件 → ${path.relative(process.cwd(), outPath)}`);
    } catch (err) {
      console.log("失敗");
      console.error(`[${source.key}]`, err);
    }
  }
}

main();
