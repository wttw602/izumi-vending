// 商品・自販機の属性の共通定義（フォーム・表示で共用）

// 容器（商品の属性）
export const CONTAINERS = [
  { value: "pet", label: "ペットボトル" },
  { value: "can", label: "缶" },
  { value: "bottlecan", label: "缶（フタあり）" },
  { value: "bottle", label: "ビン" },
  { value: "paper", label: "紙パック" },
  { value: "other", label: "その他" },
] as const;

export function containerLabel(v: string | null | undefined): string {
  if (!v) return "";
  return CONTAINERS.find((c) => c.value === v)?.label ?? v;
}

// 表示用: ペットボトルはマジョリティなので省略し、缶・ビン等のみ表示する
export function containerLabelForDisplay(v: string | null | undefined): string {
  if (!v || v === "pet") return "";
  return containerLabel(v);
}

// 温度（取扱＝machine_product の属性）
export const TEMPERATURES = [
  { value: "cold", label: "つめたい", short: "冷", color: "#2563eb" },
  { value: "hot", label: "あたたかい", short: "温", color: "#dc2626" },
] as const;

export function temperatureLabel(v: string | null | undefined): string {
  if (!v) return "";
  return TEMPERATURES.find((t) => t.value === v)?.label ?? v;
}

export function temperatureMeta(v: string | null | undefined) {
  if (!v) return null;
  return TEMPERATURES.find((t) => t.value === v) ?? null;
}

// キャッシュレス種別（自販機の属性・複数選択）
export const CASHLESS_METHODS = [
  { value: "transit", label: "交通系IC" }, // Suica / PASMO 等
  { value: "qr", label: "QRコード" }, // PayPay / 楽天ペイ 等
  { value: "credit", label: "クレジット・タッチ決済" },
  { value: "emoney", label: "電子マネー" }, // iD / QUICPay / 楽天Edy 等
] as const;

/** CSV文字列 <-> 値配列 */
export function parseCashless(csv: string | null | undefined): string[] {
  if (!csv) return [];
  return csv
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

export function cashlessLabels(csv: string | null | undefined): string[] {
  const values = parseCashless(csv);
  return values.map(
    (v) => CASHLESS_METHODS.find((m) => m.value === v)?.label ?? v,
  );
}
