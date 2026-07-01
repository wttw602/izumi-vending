import Link from "next/link";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { products } from "@/db/schema";
import { updateProduct, deleteProduct } from "../actions";
import { CATEGORIES } from "@/lib/categories";
import { CONTAINERS } from "@/lib/attributes";
import { input, label, btnPrimary, btnDanger, card } from "@/lib/ui";

export const dynamic = "force-dynamic";

export default async function AdminProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const productId = Number(id);
  if (!Number.isFinite(productId)) notFound();

  const [product] = await db
    .select()
    .from(products)
    .where(eq(products.id, productId));
  if (!product) notFound();

  return (
    <div className="space-y-6">
      <div className="text-sm">
        <Link href="/admin/products" className="text-accent hover:underline">
          ← 商品マスタ
        </Link>
      </div>
      <h1 className="text-2xl font-bold">{product.name} を編集</h1>

      <section className={card}>
        <form action={updateProduct} className="grid gap-3 sm:grid-cols-2">
          <input type="hidden" name="id" value={product.id} />
          <div>
            <label className={label} htmlFor="name">
              商品名 <span className="text-red-500">*</span>
            </label>
            <input
              id="name"
              name="name"
              required
              defaultValue={product.name}
              className={input}
            />
          </div>
          <div>
            <label className={label} htmlFor="brand">
              ブランド
            </label>
            <input
              id="brand"
              name="brand"
              defaultValue={product.brand ?? ""}
              className={input}
            />
          </div>
          <div>
            <label className={label} htmlFor="category">
              カテゴリ
            </label>
            <select
              id="category"
              name="category"
              defaultValue={product.category ?? ""}
              className={input}
            >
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
            <select
              id="container"
              name="container"
              defaultValue={product.container ?? ""}
              className={input}
            >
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
              defaultValue={product.sizeMl ?? ""}
              className={input}
            />
          </div>
          <div>
            <label className={label} htmlFor="imageUrl">
              画像URL
            </label>
            <input
              id="imageUrl"
              name="imageUrl"
              defaultValue={product.imageUrl ?? ""}
              className={input}
            />
          </div>
          <div className="sm:col-span-2">
            <button type="submit" className={btnPrimary}>
              保存する
            </button>
          </div>
        </form>
      </section>

      <section className={card}>
        <h2 className="font-bold text-red-600">商品の削除</h2>
        <p className="mt-1 text-xs text-muted">
          この商品を含む各自販機の取扱情報からも削除されます。
        </p>
        <form action={deleteProduct} className="mt-3">
          <input type="hidden" name="id" value={product.id} />
          <button type="submit" className={btnDanger}>
            この商品を削除する
          </button>
        </form>
      </section>
    </div>
  );
}
