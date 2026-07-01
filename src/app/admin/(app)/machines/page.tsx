import Link from "next/link";
import { asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { buildings, machines } from "@/db/schema";
import { createMachine } from "./actions";
import { CASHLESS_METHODS } from "@/lib/attributes";
import { input, label, btnPrimary, card } from "@/lib/ui";

export const dynamic = "force-dynamic";

export default async function AdminMachinesPage() {
  const buildingRows = await db
    .select()
    .from(buildings)
    .orderBy(asc(buildings.sortOrder), asc(buildings.name));

  const machineRows = await db
    .select({
      id: machines.id,
      code: machines.code,
      floorNumber: machines.floorNumber,
      locationNote: machines.locationNote,
      lastVerifiedAt: machines.lastVerifiedAt,
      buildingName: buildings.name,
      buildingSort: buildings.sortOrder,
    })
    .from(machines)
    .innerJoin(buildings, eq(machines.buildingId, buildings.id))
    .orderBy(asc(buildings.sortOrder), asc(machines.floorNumber));

  const today = new Date().toISOString().slice(0, 10);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">自販機</h1>

      {buildingRows.length === 0 ? (
        <section className={card}>
          <p className="text-sm text-muted">
            先に
            <Link href="/admin/buildings" className="text-accent underline">
              建物
            </Link>
            を登録してください。
          </p>
        </section>
      ) : (
        <section className={card}>
          <h2 className="font-bold">自販機を追加</h2>
          <form
            action={createMachine}
            className="mt-3 grid gap-3 sm:grid-cols-2"
          >
            <div>
              <label className={label} htmlFor="buildingId">
                建物 <span className="text-red-500">*</span>
              </label>
              <select
                id="buildingId"
                name="buildingId"
                required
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
                階数 <span className="text-red-500">*</span>
              </label>
              <input
                id="floorNumber"
                name="floorNumber"
                type="number"
                defaultValue={1}
                required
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
                placeholder="自販機に記載の番号"
                className={input}
              />
            </div>
            <div>
              <label className={label} htmlFor="locationNote">
                位置メモ（例: エレベーター横）
              </label>
              <input id="locationNote" name="locationNote" className={input} />
            </div>
            <div>
              <label className={label} htmlFor="lastVerifiedAt">
                最終確認日
              </label>
              <input
                id="lastVerifiedAt"
                name="lastVerifiedAt"
                type="date"
                defaultValue={today}
                className={input}
              />
            </div>
            <div className="sm:col-span-2">
              <span className={label}>支払い方法</span>
              <div className="mt-1 flex flex-wrap gap-4 rounded-md border border-border bg-background px-3 py-2 text-sm">
                <label className="flex items-center gap-1.5">
                  <input type="checkbox" name="acceptsCash" defaultChecked />
                  現金
                </label>
                {CASHLESS_METHODS.map((m) => (
                  <label key={m.value} className="flex items-center gap-1.5">
                    <input type="checkbox" name="cashless" value={m.value} />
                    {m.label}
                  </label>
                ))}
              </div>
            </div>
            <div className="sm:col-span-2">
              <button type="submit" className={btnPrimary}>
                追加して商品を登録
              </button>
            </div>
          </form>
        </section>
      )}

      <section className={card}>
        <h2 className="font-bold">登録済みの自販機（{machineRows.length}）</h2>
        {machineRows.length === 0 ? (
          <p className="mt-3 text-sm text-muted">まだ自販機がありません。</p>
        ) : (
          <ul className="mt-3 divide-y divide-border">
            {machineRows.map((m) => (
              <li
                key={m.id}
                className="flex items-center justify-between py-3"
              >
                <div>
                  <div className="font-medium">
                    {m.code ? `${m.code}・` : ""}
                    {m.buildingName} {m.floorNumber}F
                  </div>
                  <div className="text-xs text-muted">
                    {m.locationNote ?? "位置メモなし"}
                    {m.lastVerifiedAt ? ` ・ 最終確認 ${m.lastVerifiedAt}` : ""}
                  </div>
                </div>
                <Link
                  href={`/admin/machines/${m.id}`}
                  className="text-sm text-accent hover:underline"
                >
                  商品・編集 →
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
