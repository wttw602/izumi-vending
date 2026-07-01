import Link from "next/link";
import { asc } from "drizzle-orm";
import { db } from "@/db";
import { products } from "@/db/schema";
import { createProduct } from "./actions";
import { CATEGORIES, categoryLabel } from "@/lib/categories";
import { CONTAINERS, containerLabel } from "@/lib/attributes";
import { input, label, btnPrimary, card } from "@/lib/ui";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage() {
  const rows = await db.select().from(products).orderBy(asc(products.name));

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">商品マスタ</h1>

      <section className={card}>
        <h2 className="font-bold">商品を追加</h2>
        <form action={createProduct} className="mt-3 grid gap-3 sm:grid-cols-2">
          <div>
            <label className={label} htmlFor="name">
              商品名 <span className="text-red-500">*</span>
            </label>
            <input id="name" name="name" required className={input} />
          </div>
          <div>
            <label className={label} htmlFor="brand">
              ブランド（任意）
            </label>
            <input id="brand" name="brand" className={input} />
          </div>
          <div>
            <label className={label} htmlFor="category">
              カテゴリ
            </label>
            <select id="category" name="category" className={input}>
              <option value="">未分類</option>
              {CATEGORIES.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={label} htmlFor="container">
              容器
            </label>
            <select id="container" name="container" className={input}>
              <option value="">未設定</option>
              {CONTAINERS.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={label} htmlFor="sizeMl">
              サイズ（ml）
            </label>
            <input
              id="sizeMl"
              name="sizeMl"
              type="number"
              placeholder="500"
              className={input}
            />
          </div>
          <div>
            <label className={label} htmlFor="imageUrl">
              画像URL（任意）
            </label>
            <input id="imageUrl" name="imageUrl" className={input} />
          </div>
          <div className="sm:col-span-2">
            <button type="submit" className={btnPrimary}>
              追加する
            </button>
          </div>
        </form>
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
