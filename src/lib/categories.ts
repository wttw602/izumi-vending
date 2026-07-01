// 飲料カテゴリの共通定義（検索フィルタ・フォーム・管理画面で共用）
export const CATEGORIES = [
  { value: "coffee", label: "コーヒー" },
  { value: "tea", label: "お茶" },
  { value: "water", label: "水・ミネラルウォーター" },
  { value: "carbonated", label: "炭酸" },
  { value: "juice", label: "ジュース" },
  { value: "sports", label: "スポーツ飲料" },
  { value: "energy", label: "エナジードリンク" },
  { value: "soup", label: "スープ・ホット" },
  { value: "other", label: "その他" },
] as const;

export type CategoryValue = (typeof CATEGORIES)[number]["value"];

export function categoryLabel(value: string | null | undefined): string {
  if (!value) return "未分類";
  return CATEGORIES.find((c) => c.value === value)?.label ?? value;
}
