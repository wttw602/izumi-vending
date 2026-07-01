import Link from "next/link";
import { notFound } from "next/navigation";
import { asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { buildings, machines, machineProducts, products } from "@/db/schema";
import {
  updateMachine,
  deleteMachine,
  addMachineProduct,
  updateMachineProduct,
  removeMachineProduct,
} from "../actions";
import { categoryLabel } from "@/lib/categories";
import {
  input,
  label,
  btnPrimary,
  btnSecondary,
  btnDanger,
  card,
} from "@/lib/ui";

export const dynamic = "force-dynamic";

export default async function AdminMachineDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const machineId = Number(id);
  if (!Number.isFinite(machineId)) notFound();

  const [machine] = await db
    .select()
    .from(machines)
    .where(eq(machines.id, machineId));
  if (!machine) notFound();

  const [buildingRows, productRows, currentRows] = await Promise.all([
    db
      .select()
      .from(buildings)
      .orderBy(asc(buildings.sortOrder), asc(buildings.name)),
    db.select().from(products).orderBy(asc(products.name)),
    db
      .select({
        id: machineProducts.id,
        price: machineProducts.price,
        available: machineProducts.available,
        productName: products.name,
        productBrand: products.brand,
        productCategory: products.category,
      })
      .from(machineProducts)
      .innerJoin(products, eq(machineProducts.productId, products.id))
      .where(eq(machineProducts.machineId, machineId))
      .orderBy(asc(products.name)),
  ]);

  const building = buildingRows.find((b) => b.id === machine.buildingId);

  return (
    <div className="space-y-6">
      <div className="text-sm">
        <Link href="/admin/machines" className="text-accent hover:underline">
          ← 自販機一覧
        </Link>
      </div>
      <h1 className="text-2xl font-bold">
        {building?.name} {machine.floorNumber}F の自販機
      </h1>

      {/* 取扱商品 */}
      <section className={card}>
        <h2 className="font-bold">取扱商品（{currentRows.length}）</h2>

        {currentRows.length === 0 ? (
          <p className="mt-2 text-sm text-muted">
            まだ商品が登録されていません。
          </p>
        ) : (
          <ul className="mt-3 space-y-2">
            {currentRows.map((mp) => (
              <li
                key={mp.id}
                className="rounded-lg border border-border p-3"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <span className="font-medium">{mp.productName}</span>
                    <span className="ml-2 text-xs text-muted">
                      {[mp.productBrand, categoryLabel(mp.productCategory)]
                        .filter(Boolean)
                        .join(" ・ ")}
                    </span>
                  </div>
                </div>
                <div className="mt-2 flex flex-wrap items-center gap-3">
                  <form
                    action={updateMachineProduct}
                    className="flex items-center gap-2"
                  >
                    <input type="hidden" name="id" value={mp.id} />
                    <input
                      type="hidden"
                      name="machineId"
                      value={machineId}
                    />
                    <span className="text-sm text-muted">¥</span>
                    <input
                      name="price"
                      type="number"
                      defaultValue={mp.price ?? ""}
                      placeholder="価格"
                      className={`${input} w-24`}
                    />
                    <label className="flex items-center gap-1 text-sm">
                      <input
                        type="checkbox"
                        name="available"
                        defaultChecked={mp.available}
                      />
                      在庫あり
                    </label>
                    <button type="submit" className={btnSecondary}>
                      更新
                    </button>
                  </form>
                  <form action={removeMachineProduct}>
                    <input type="hidden" name="id" value={mp.id} />
                    <input
                      type="hidden"
                      name="machineId"
                      value={machineId}
                    />
                    <button type="submit" className={btnDanger}>
                      削除
                    </button>
                  </form>
                </div>
              </li>
            ))}
          </ul>
        )}

        <div className="mt-4 border-t border-border pt-4">
          <h3 className="text-sm font-bold">商品を追加</h3>
          {productRows.length === 0 ? (
            <p className="mt-2 text-sm text-muted">
              先に
              <Link href="/admin/products" className="text-accent underline">
                商品マスタ
              </Link>
              に商品を登録してください。
            </p>
          ) : (
            <form
              action={addMachineProduct}
              className="mt-2 flex flex-wrap items-end gap-2"
            >
              <input type="hidden" name="machineId" value={machineId} />
              <div>
                <label className={label} htmlFor="productId">
                  商品
                </label>
                <select
                  id="productId"
                  name="productId"
                  required
                  className={input}
                >
                  {productRows.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                      {p.brand ? `（${p.brand}）` : ""}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className={label} htmlFor="price">
                  価格
                </label>
                <input
                  id="price"
                  name="price"
                  type="number"
                  placeholder="130"
                  className={`${input} w-24`}
                />
              </div>
              <button type="submit" className={btnPrimary}>
                追加
              </button>
            </form>
          )}
        </div>
      </section>

      {/* 基本情報の編集 */}
      <section className={card}>
        <h2 className="font-bold">自販機の情報</h2>
        <form action={updateMachine} className="mt-3 grid gap-3 sm:grid-cols-2">
          <input type="hidden" name="id" value={machine.id} />
          <div>
            <label className={label} htmlFor="buildingId">
              建物
            </label>
            <select
              id="buildingId"
              name="buildingId"
              defaultValue={machine.buildingId}
              className={input}
            >
              {buildingRows.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={label} htmlFor="floorNumber">
              階数
            </label>
            <input
              id="floorNumber"
              name="floorNumber"
              type="number"
              defaultValue={machine.floorNumber}
              className={input}
            />
          </div>
          <div>
            <label className={label} htmlFor="locationNote">
              位置メモ
            </label>
            <input
              id="locationNote"
              name="locationNote"
              defaultValue={machine.locationNote ?? ""}
              className={input}
            />
          </div>
          <div>
            <label className={label} htmlFor="lastVerifiedAt">
              最終確認日
            </label>
            <input
              id="lastVerifiedAt"
              name="lastVerifiedAt"
              type="date"
              defaultValue={machine.lastVerifiedAt ?? ""}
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
        <h2 className="font-bold text-red-600">自販機の削除</h2>
        <form action={deleteMachine} className="mt-3">
          <input type="hidden" name="id" value={machine.id} />
          <button type="submit" className={btnDanger}>
            この自販機を削除する
          </button>
        </form>
      </section>
    </div>
  );
}
