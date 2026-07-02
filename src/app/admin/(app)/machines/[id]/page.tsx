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
  CASHLESS_METHODS,
  TEMPERATURES,
  containerLabel,
  parseCashless,
  temperatureLabel,
} from "@/lib/attributes";
import {
  input,
  label,
  btnPrimary,
  btnSecondary,
  btnDanger,
  card,
} from "@/lib/ui";

// 容器・容量を「ペットボトル・500ml」形式でまとめる（ペット/缶の判別用）
function productDetail(
  container: string | null,
  sizeMl: number | null,
): string {
  return [containerLabel(container), sizeMl ? `${sizeMl}ml` : ""]
    .filter(Boolean)
    .join("・");
}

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
        temperature: machineProducts.temperature,
        available: machineProducts.available,
        productName: products.name,
        productBrand: products.brand,
        productCategory: products.category,
        productContainer: products.container,
        productSizeMl: products.sizeMl,
      })
      .from(machineProducts)
      .innerJoin(products, eq(machineProducts.productId, products.id))
      .where(eq(machineProducts.machineId, machineId))
      .orderBy(asc(products.name)),
  ]);

  const building = buildingRows.find((b) => b.id === machine.buildingId);

  // 商品プルダウンをメーカー（brand）ごとにグループ化。brand未設定は「その他」に。
  const productGroups = (() => {
    const map = new Map<string, typeof productRows>();
    for (const p of productRows) {
      const key = p.brand?.trim() || "その他";
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(p);
    }
    return [...map.entries()].sort((a, b) => {
      if (a[0] === "その他") return 1;
      if (b[0] === "その他") return -1;
      return a[0].localeCompare(b[0], "ja");
    });
  })();

  return (
    <div className="space-y-6">
      <div className="text-sm">
        <Link href="/admin/machines" className="text-accent hover:underline">
          ← 自販機一覧
        </Link>
      </div>
      <h1 className="text-2xl font-bold">
        {machine.code ? `${machine.code}・` : ""}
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
                      {[
                        mp.productBrand,
                        productDetail(mp.productContainer, mp.productSizeMl),
                        categoryLabel(mp.productCategory),
                        temperatureLabel(mp.temperature),
                      ]
                        .filter(Boolean)
                        .join(" ・ ")}
                    </span>
                  </div>
                </div>
                <div className="mt-2 flex flex-wrap items-center gap-3">
                  <form
                    action={updateMachineProduct}
                    className="flex flex-wrap items-center gap-2"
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
                    <select
                      name="temperature"
                      defaultValue={mp.temperature ?? ""}
                      className={`${input} w-28`}
                    >
                      <option value="">温度なし</option>
                      {TEMPERATURES.map((t) => (
                        <option key={t.value} value={t.value}>
                          {t.label}
                        </option>
                      ))}
                    </select>
                    <label className="flex items-center gap-1 whitespace-nowrap text-sm">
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
                  {productGroups.map(([maker, items]) => (
                    <optgroup key={maker} label={maker}>
                      {items.map((p) => {
                        const detail = productDetail(p.container, p.sizeMl);
                        return (
                          <option key={p.id} value={p.id}>
                            {detail ? `${p.name}（${detail}）` : p.name}
                          </option>
                        );
                      })}
                    </optgroup>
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
              <div>
                <label className={label} htmlFor="temperature">
                  温度
                </label>
                <select
                  id="temperature"
                  name="temperature"
                  className={`${input} w-28`}
                >
                  <option value="">なし</option>
                  {TEMPERATURES.map((t) => (
                    <option key={t.value} value={t.value}>
                      {t.label}
                    </option>
                  ))}
                </select>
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
            <label className={label} htmlFor="code">
              管理番号（例: M042）
            </label>
            <input
              id="code"
              name="code"
              defaultValue={machine.code ?? ""}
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
            <span className={label}>支払い方法</span>
            <div className="mt-1 flex flex-wrap gap-4 rounded-md border border-border bg-background px-3 py-2 text-sm">
              <label className="flex items-center gap-1.5">
                <input
                  type="checkbox"
                  name="acceptsCash"
                  defaultChecked={machine.acceptsCash}
                />
                現金
              </label>
              {CASHLESS_METHODS.map((m) => (
                <label key={m.value} className="flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    name="cashless"
                    value={m.value}
                    defaultChecked={parseCashless(machine.cashless).includes(
                      m.value,
                    )}
                  />
                  {m.label}
                </label>
              ))}
            </div>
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
