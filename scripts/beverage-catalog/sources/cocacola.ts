// 日本コカ・コーラ QRT スクレイパ
// https://j.cocacola.co.jp/qrt/
//
// 調査結果:
//  - 一覧ページ(/qrt/)自体が製品カタログ。Accept-Language: ja で日本語名が返る。
//    各 <div class="product_list"> がカテゴリ、内側の <li><a href="qrt/NNN/">
//    <img .../><span class="p_name">商品名</span></a> が1製品。
//  - 個別の詳細ページ(.htm)は栄養成分と製品画像のみで、容量/容器/JANのテキストは無い。
//    → 保存する列が増えないため、一覧ページのみを取得する（1リクエスト・堅牢）。
//    栄養成分の付加取得は将来の拡張余地（raw に detailUrl を残す）。

import { parse } from "node-html-parser";
import { fetchHtml } from "../http";
import type { CatalogRecord, CatalogSource, RawRecord } from "../types";

const BASE = "https://j.cocacola.co.jp";
const INDEX_URL = `${BASE}/qrt/`;
const MAKER = "日本コカ・コーラ";

// カテゴリ見出し(btn_toggle)→ アプリの CATEGORIES value。
// キーは中点を「・」(U+30FB)に正規化した文字列で照合する。
const CATEGORY_MAP: Record<string, string> = {
  "コカ・コーラ": "carbonated",
  炭酸飲料: "carbonated",
  コーヒー: "coffee",
  ココア: "other",
  ジュース: "juice",
  乳性: "other",
  エナジー: "energy",
  スポーツ: "sports",
  お茶: "tea",
  紅茶: "tea",
  水: "water",
  スープ: "soup",
};

// FOSHU(トクホ)の重複グループ/項目は除外する
const SKIP_LABEL = "トクホ・機能性表示食品";

/** 全角中点(･)を「・」に正規化して照合しやすくする */
function normDot(s: string): string {
  return s.replace(/･/g, "・").trim();
}

function absImage(src: string): string | null {
  const i = src.indexOf("qrt/");
  if (i < 0) return null;
  return `${BASE}/${src.slice(i)}`;
}

export const cocacola: CatalogSource = {
  key: "cocacola",
  label: MAKER,

  async fetchAll(): Promise<RawRecord[]> {
    const html = await fetchHtml(INDEX_URL, { lang: "ja" });
    const root = parse(html, { comment: false }); // HTMLコメント内のダミー項目を無視
    const records: RawRecord[] = [];

    for (const block of root.querySelectorAll(".product_list")) {
      const categoryLabel = normDot(
        block.querySelector(".btn_toggle")?.textContent ?? "",
      );
      if (categoryLabel === SKIP_LABEL) continue;

      for (const a of block.querySelectorAll("ul.block_list li a")) {
        const href = a.getAttribute("href") ?? "";
        const m = href.match(/qrt\/(\d+)\//);
        if (!m) continue;
        const name = normDot(a.querySelector(".p_name")?.textContent ?? "");
        if (!name || name === SKIP_LABEL) continue;

        const imgSrc = a.querySelector("img")?.getAttribute("src") ?? "";
        records.push({
          sourceId: m[1],
          name,
          categoryLabel,
          imageUrl: absImage(imgSrc),
          detailUrl: `${BASE}/qrt/${m[1]}/`,
        });
      }
    }
    return records;
  },

  normalize(raw: RawRecord[]): CatalogRecord[] {
    return raw.map((r) => ({
      source: "cocacola",
      sourceId: String(r.sourceId),
      name: String(r.name),
      brand: null,
      maker: MAKER,
      category: CATEGORY_MAP[String(r.categoryLabel)] ?? "other",
      container: null, // QRTには容器情報なし
      sizeMl: null, // QRTには容量情報なし
      imageUrl: (r.imageUrl as string | null) ?? null,
      jan: null,
      raw: r,
    }));
  },
};
