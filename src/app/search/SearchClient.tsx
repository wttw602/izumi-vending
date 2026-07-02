"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type { SearchRow } from "@/lib/queries";
import { CATEGORIES, categoryLabel } from "@/lib/categories";
import { containerLabelForDisplay, temperatureMeta } from "@/lib/attributes";
import { input } from "@/lib/ui";

export function SearchClient({ rows }: { rows: SearchRow[] }) {
  const [q, setQ] = useState("");
  const [category, setCategory] = useState("");

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    return rows.filter((r) => {
      if (category && r.category !== category) return false;
      if (!query) return true;
      const haystack = `${r.productName} ${r.brand ?? ""}`.toLowerCase();
      return haystack.includes(query);
    });
  }, [rows, q, category]);

  // 商品ごとにグルーピング（同名商品が複数自販機にある）
  const groups = useMemo(() => {
    const map = new Map<string, SearchRow[]>();
    for (const r of filtered) {
      const key = `${r.productName}__${r.brand ?? ""}__${r.container ?? ""}__${r.sizeMl ?? ""}`;
      const list = map.get(key) ?? [];
      list.push(r);
      map.set(key, list);
    }
    return [...map.entries()].map(([key, list]) => ({
      key,
      product: list[0],
      machines: list,
    }));
  }, [filtered]);

  return (
    <div className="space-y-6">
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="sm:col-span-2">
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="商品名・ブランドで検索（例: コーヒー、ポカリ）"
            className={input}
          />
        </div>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className={input}
        >
          <option value="">すべてのカテゴリ</option>
          {CATEGORIES.map((c) => (
            <option key={c.value} value={c.value}>
              {c.label}
            </option>
          ))}
        </select>
      </div>

      <p className="text-sm text-muted">
        {groups.length} 件の商品 / {filtered.length} 台の取扱
      </p>

      {groups.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-card p-8 text-center text-sm text-muted">
          該当する商品が見つかりませんでした。
        </div>
      ) : (
        <div className="space-y-4">
          {groups.map(({ key, product, machines }) => (
            <div
              key={key}
              className="rounded-xl border border-border bg-card p-4"
            >
              <div className="flex items-center justify-between">
                <div>
                  <span className="font-bold">{product.productName}</span>
                  <span className="ml-2 text-xs text-muted">
                    {[
                      product.brand,
                      categoryLabel(product.category),
                      containerLabelForDisplay(product.container),
                      product.sizeMl ? `${product.sizeMl}ml` : "",
                    ]
                      .filter(Boolean)
                      .join(" ・ ")}
                  </span>
                </div>
                <span className="ml-2 shrink-0 whitespace-nowrap text-xs text-muted">
                  {machines.length} 台
                </span>
              </div>
              <ul className="mt-3 divide-y divide-border">
                {machines.map((m) => (
                  <li
                    key={m.machineProductId}
                    className="flex items-center justify-between py-2 text-sm"
                  >
                    <Link
                      href={`/machines/${m.machineId}`}
                      className="hover:text-accent hover:underline"
                    >
                      {m.machineCode ? `${m.machineCode}・` : ""}
                      {m.buildingName} {m.floorNumber}F
                      {m.locationNote ? ` ・ ${m.locationNote}` : ""}
                      {(() => {
                        const meta = temperatureMeta(m.temperature);
                        return meta ? (
                          <span
                            className="ml-1.5 rounded px-1 text-[10px] font-bold text-white"
                            style={{ backgroundColor: meta.color }}
                          >
                            {meta.short}
                          </span>
                        ) : null;
                      })()}
                      {!m.available && (
                        <span className="ml-2 text-xs text-red-500">
                          売切
                        </span>
                      )}
                    </Link>
                    <span className="font-medium tabular-nums">
                      {m.price != null ? `¥${m.price}` : "—"}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
