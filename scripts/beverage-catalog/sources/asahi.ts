// アサヒ飲料ソース（後回し・スタブ）
//
// データ源: 商品カタログPDF（例: pdf_catalog_products_01.pdf）。
// 商品名・容量・容器・JAN/GTIN・加温販売可否を持つが、PDFが埋め込みカスタム
// フォントのため、テキスト抽出すると商品名が文字化けする（JANや数値スペックは
// クリーンに取れる）。
//
// 将来の実装方針:
//  1) poppler(pdftoppm) 等でページを画像化 → ビジョン/OCR で 商品名・容量・容器 を抽出。
//  2) JAN/GTIN・寸法・容量の数値はテキスト抽出でも取得可能なので併用して照合。
//  3) 容器は「缶(フタあり)=bottlecan」等、CONTAINERS の value にマップ。
//
// 実装したら registry.ts のコメントアウトを外して登録する。

import type { CatalogRecord, CatalogSource, RawRecord } from "../types";

export const asahi: CatalogSource = {
  key: "asahi",
  label: "アサヒ飲料",

  async fetchAll(): Promise<RawRecord[]> {
    console.warn("[asahi] 未実装（後回し）。空配列を返します。");
    return [];
  },

  normalize(raw: RawRecord[]): CatalogRecord[] {
    void raw; // 後で実装。生レコード→CatalogRecord変換をここに書く。
    return [];
  },
};
