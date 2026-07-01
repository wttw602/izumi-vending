/**
 * URL用スラッグを生成する。ASCII英数字とハイフンのみに正規化。
 * 日本語など変換できない場合は接頭辞＋ランダムで一意な値を返す。
 */
export function slugify(input: string, prefix = "item"): string {
  const base = input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  if (base) return base;
  return `${prefix}-${Math.random().toString(36).slice(2, 8)}`;
}
