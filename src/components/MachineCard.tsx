import Link from "next/link";
import type { MachineWithProducts } from "@/lib/queries";
import { categoryLabel } from "@/lib/categories";
import {
  containerLabel,
  temperatureMeta,
  cashlessLabels,
} from "@/lib/attributes";

function TempBadge({ value }: { value: string | null }) {
  const meta = temperatureMeta(value);
  if (!meta) return null;
  return (
    <span
      className="ml-1.5 rounded px-1 text-[10px] font-bold text-white"
      style={{ backgroundColor: meta.color }}
    >
      {meta.short}
    </span>
  );
}

export function MachineCard({
  machine,
  heading,
  showReportLink = true,
}: {
  machine: MachineWithProducts;
  heading?: string;
  showReportLink?: boolean;
}) {
  const cashless = cashlessLabels(machine.cashless);

  return (
    <div className="rounded-xl border border-border bg-card p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          {heading && <div className="text-sm text-muted">{heading}</div>}
          <div className="font-medium">
            {machine.code && (
              <span className="mr-1.5 rounded bg-foreground/5 px-1.5 py-0.5 text-xs font-bold">
                {machine.code}
              </span>
            )}
            {machine.locationNote ?? "設置場所（メモなし）"}
          </div>
        </div>
        {machine.lastVerifiedAt && (
          <span className="rounded-full bg-background px-2 py-0.5 text-xs text-muted">
            最終確認 {machine.lastVerifiedAt}
          </span>
        )}
      </div>

      {/* 支払い方法 */}
      {(machine.acceptsCash || cashless.length > 0) && (
        <div className="mt-2 flex flex-wrap gap-1">
          {machine.acceptsCash && (
            <span className="rounded-full border border-border px-2 py-0.5 text-[11px] text-muted">
              現金
            </span>
          )}
          {cashless.map((c) => (
            <span
              key={c}
              className="rounded-full border border-accent/30 bg-accent/5 px-2 py-0.5 text-[11px] text-accent"
            >
              {c}
            </span>
          ))}
        </div>
      )}

      {machine.products.length === 0 ? (
        <p className="mt-3 text-sm text-muted">
          取扱商品はまだ登録されていません。
        </p>
      ) : (
        <ul className="mt-3 divide-y divide-border">
          {machine.products.map((p) => (
            <li
              key={p.machineProductId}
              className="flex items-center justify-between py-1.5 text-sm"
            >
              <span className={p.available ? "" : "text-muted line-through"}>
                {p.name}
                <TempBadge value={p.temperature} />
                <span className="ml-2 text-xs text-muted">
                  {[
                    categoryLabel(p.category),
                    containerLabel(p.container),
                    p.sizeMl ? `${p.sizeMl}ml` : "",
                  ]
                    .filter(Boolean)
                    .join(" ")}
                </span>
                {!p.available && (
                  <span className="ml-2 text-xs text-red-500">売切</span>
                )}
              </span>
              <span className="font-medium tabular-nums">
                {p.price != null ? `¥${p.price}` : "—"}
              </span>
            </li>
          ))}
        </ul>
      )}

      {showReportLink && (
        <div className="mt-3 border-t border-border pt-3">
          <Link
            href={`/report/${machine.id}`}
            className="text-xs text-accent hover:underline"
          >
            商品の追加・削除・価格変更を報告する →
          </Link>
        </div>
      )}
    </div>
  );
}
