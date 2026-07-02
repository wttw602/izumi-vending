// スクレイパ・ソースの登録簿。
// 他社を追加するときは CatalogSource を実装し、ここに1行足すだけ。

import { cocacola } from "./sources/cocacola";
// import { asahi } from "./sources/asahi"; // 後回し（実装したら有効化）
import type { CatalogSource } from "./types";

export const sources: CatalogSource[] = [
  cocacola,
  // asahi,
];
