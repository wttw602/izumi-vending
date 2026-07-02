import Link from "next/link";
import { asc } from "drizzle-orm";
import { db } from "@/db";
import { products } from "@/db/schema";
import ProductCreateForm from "./ProductCreateForm";
import { categoryLabel } from "@/lib/categories";
import { containerLabel } from "@/lib/attributes";
import { card } from "@/lib/ui";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage() {
  const rows = await db.select().from(products).orderBy(asc(products.name));

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">商品マスタ</h1>

      <section className={card}>
        <h2 className="font-bold">商品を追加</h2>
        <p className="mt-1 text-xs text-muted">
          商品名を入力すると飲料カタログから候補を表示します（選択で各項目を自動入力）。
        </p>
        <ProductCreateForm />
      </section>

      <section className={card}>
        <h2 className="font-bold">登録済みの商品（{rows.length}）</h2>
        {rows.length === 0 ? (
          <p className="mt-3 text-sm text-muted">まだ商品がありません。</p>
        ) : (
          <ul className="mt-3 divide-y divide-border">
            {rows.map((p) => (
              <li
                key={p.id}
                className="flex items-center justify-between py-3"
              >
                <div>
                  <div className="font-medium">{p.name}</div>
                  <div className="text-xs text-muted">
                    {[
                      p.brand,
                      categoryLabel(p.category),
                      containerLabel(p.container),
                      p.sizeMl ? `${p.sizeMl}ml` : "",
                    ]
                      .filter(Boolean)
                      .join(" ・ ")}
                  </div>
                </div>
                <Link
                  href={`/admin/products/${p.id}`}
                  className="text-sm text-accent hover:underline"
                >
                  編集 →
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
