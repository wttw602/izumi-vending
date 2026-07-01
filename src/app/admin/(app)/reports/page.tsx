import { asc, eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import {
  buildings,
  machines,
  products,
  reports,
} from "@/db/schema";
import { categoryLabel } from "@/lib/categories";
import { input, label, btnPrimary, btnDanger, card } from "@/lib/ui";
import { approveNewMachine, approveProductChange, rejectReport } from "./actions";

export const dynamic = "force-dynamic";

const actionLabel: Record<string, string> = {
  added: "商品の追加",
  removed: "商品の削除",
  price_change: "価格変更",
};

export default async function AdminReportsPage() {
  const pending = await db
    .select()
    .from(reports)
    .where(eq(reports.status, "pending"))
    .orderBy(asc(reports.createdAt));

  // 参照系をまとめて取得
  const buildingIds = pending
    .map((r) => r.buildingId)
    .filter((v): v is number => v != null);
  const machineIds = pending
    .map((r) => r.machineId)
    .filter((v): v is number => v != null);

  const [buildingRows, machineRows, productRows] = await Promise.all([
    buildingIds.length
      ? db.select().from(buildings).where(inArray(buildings.id, buildingIds))
      : Promise.resolve([]),
    machineIds.length
      ? db
          .select({
            id: machines.id,
            floorNumber: machines.floorNumber,
            locationNote: machines.locationNote,
            buildingName: buildings.name,
          })
          .from(machines)
          .innerJoin(buildings, eq(machines.buildingId, buildings.id))
          .where(inArray(machines.id, machineIds))
      : Promise.resolve([]),
    db.select().from(products).orderBy(asc(products.name)),
  ]);

  const buildingMap = new Map(buildingRows.map((b) => [b.id, b]));
  const machineMap = new Map(machineRows.map((m) => [m.id, m]));
  const productMap = new Map(productRows.map((p) => [p.id, p]));

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">
        報告 <span className="text-muted">（未処理 {pending.length}）</span>
      </h1>

      {pending.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-card p-8 text-center text-sm text-muted">
          未処理の報告はありません。
        </div>
      ) : (
        <div className="space-y-4">
          {pending.map((r) => {
            const building = r.buildingId
              ? buildingMap.get(r.buildingId)
              : undefined;
            const machine = r.machineId
              ? machineMap.get(r.machineId)
              : undefined;
            const reportedProduct = r.productId
              ? productMap.get(r.productId)
              : undefined;

            return (
              <div key={r.id} className={card}>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-accent/10 px-2.5 py-0.5 text-xs font-medium text-accent">
                    {r.type === "new_machine" ? "新規自販機" : "商品・価格"}
                  </span>
                  {r.action && (
                    <span className="text-xs text-muted">
                      {actionLabel[r.action] ?? r.action}
                    </span>
                  )}
                  <span className="ml-auto text-xs text-muted">
                    {r.createdAt}
                  </span>
                </div>

                {/* 報告内容 */}
                <div className="mt-3 text-sm">
                  {r.type === "new_machine" ? (
                    <p>
                      <span className="font-medium">
                        {building?.name ?? "（建物不明）"} {r.floorNumber}F
                      </span>
                      {r.locationNote ? ` ・ ${r.locationNote}` : ""}
                    </p>
                  ) : (
                    <p>
                      <span className="font-medium">
                        {machine
                          ? `${machine.buildingName} ${machine.floorNumber}F`
                          : "（自販機不明）"}
                      </span>
                      {machine?.locationNote ? ` ・ ${machine.locationNote}` : ""}
                      <br />
                      対象商品:{" "}
                      {reportedProduct
                        ? `${reportedProduct.name}（${categoryLabel(
                            reportedProduct.category,
                          )}）`
                        : r.productName ?? "（未指定）"}
                      {r.price != null ? ` / ¥${r.price}` : ""}
                    </p>
                  )}
                  {r.comment && (
                    <p className="mt-1 text-muted">コメント: {r.comment}</p>
                  )}
                  {r.photoUrl && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={r.photoUrl}
                      alt="報告写真"
                      className="mt-2 max-h-48 rounded-lg border border-border"
                    />
                  )}
                </div>

                {/* 承認フォーム */}
                <div className="mt-4 border-t border-border pt-4">
                  {r.type === "new_machine" ? (
                    <form action={approveNewMachine} className="flex items-center gap-2">
                      <input type="hidden" name="reportId" value={r.id} />
                      <button type="submit" className={btnPrimary}>
                        承認して自販機を追加
                      </button>
                    </form>
                  ) : machine ? (
                    <form
                      action={approveProductChange}
                      className="flex flex-wrap items-end gap-2"
                    >
                      <input type="hidden" name="reportId" value={r.id} />
                      <input type="hidden" name="machineId" value={r.machineId ?? ""} />
                      <input type="hidden" name="action" value={r.action ?? ""} />
                      <div>
                        <label className={label} htmlFor={`product-${r.id}`}>
                          反映する商品
                        </label>
                        <select
                          id={`product-${r.id}`}
                          name="productId"
                          defaultValue={r.productId ?? ""}
                          required
                          className={input}
                        >
                          <option value="">選択してください</option>
                          {productRows.map((p) => (
                            <option key={p.id} value={p.id}>
                              {p.name}
                              {p.brand ? `（${p.brand}）` : ""}
                            </option>
                          ))}
                        </select>
                      </div>
                      {r.action !== "removed" && (
                        <div>
                          <label className={label} htmlFor={`price-${r.id}`}>
                            価格
                          </label>
                          <input
                            id={`price-${r.id}`}
                            name="price"
                            type="number"
                            defaultValue={r.price ?? ""}
                            className={`${input} w-24`}
                          />
                        </div>
                      )}
                      <button type="submit" className={btnPrimary}>
                        承認して反映
                      </button>
                    </form>
                  ) : (
                    <p className="text-sm text-red-600">
                      対象の自販機が見つかりません（削除済みの可能性）。却下してください。
                    </p>
                  )}

                  {r.type === "product_change" && !r.productId && (
                    <p className="mt-2 text-xs text-muted">
                      報告は自由入力の商品名です。マスタに無い場合は先に
                      「商品マスタ」で登録してから選択してください。
                    </p>
                  )}

                  {/* 却下フォーム */}
                  <form
                    action={rejectReport}
                    className="mt-3 flex flex-wrap items-end gap-2"
                  >
                    <input type="hidden" name="reportId" value={r.id} />
                    <div className="flex-1 min-w-48">
                      <label className={label} htmlFor={`note-${r.id}`}>
                        却下理由（任意）
                      </label>
                      <input
                        id={`note-${r.id}`}
                        name="adminNote"
                        className={input}
                      />
                    </div>
                    <button type="submit" className={btnDanger}>
                      却下
                    </button>
                  </form>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
