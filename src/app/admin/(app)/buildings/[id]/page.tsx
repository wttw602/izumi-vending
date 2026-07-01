import Link from "next/link";
import { notFound } from "next/navigation";
import { asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { buildings, floorMaps } from "@/db/schema";
import {
  updateBuilding,
  deleteBuilding,
  addFloor,
  deleteFloor,
} from "../actions";
import { input, label, btnPrimary, btnSecondary, btnDanger, card } from "@/lib/ui";

export const dynamic = "force-dynamic";

export default async function AdminBuildingDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const buildingId = Number(id);
  if (!Number.isFinite(buildingId)) notFound();

  const [building] = await db
    .select()
    .from(buildings)
    .where(eq(buildings.id, buildingId));
  if (!building) notFound();

  const floors = await db
    .select()
    .from(floorMaps)
    .where(eq(floorMaps.buildingId, buildingId))
    .orderBy(asc(floorMaps.floorNumber));

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 text-sm">
        <Link href="/admin/buildings" className="text-accent hover:underline">
          ← 建物一覧
        </Link>
      </div>
      <h1 className="text-2xl font-bold">{building.name} を編集</h1>

      <section className={card}>
        <h2 className="font-bold">基本情報</h2>
        <form action={updateBuilding} className="mt-3 grid gap-3 sm:grid-cols-2">
          <input type="hidden" name="id" value={building.id} />
          <div>
            <label className={label} htmlFor="name">
              建物名 <span className="text-red-500">*</span>
            </label>
            <input
              id="name"
              name="name"
              required
              defaultValue={building.name}
              className={input}
            />
          </div>
          <div>
            <label className={label} htmlFor="slug">
              スラッグ（URL用）
            </label>
            <input
              id="slug"
              name="slug"
              defaultValue={building.slug}
              className={input}
            />
          </div>
          <div>
            <label className={label} htmlFor="note">
              メモ
            </label>
            <input
              id="note"
              name="note"
              defaultValue={building.note ?? ""}
              className={input}
            />
          </div>
          <div>
            <label className={label} htmlFor="sortOrder">
              表示順
            </label>
            <input
              id="sortOrder"
              name="sortOrder"
              type="number"
              defaultValue={building.sortOrder}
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
        <h2 className="font-bold">階の管理</h2>
        <p className="mt-1 text-xs text-muted">
          自販機を登録するには、まずその階を作成してください。フロア図（見取り図）は後から各階にアップロードできます。
        </p>

        <form action={addFloor} className="mt-3 flex flex-wrap items-end gap-2">
          <input type="hidden" name="buildingId" value={building.id} />
          <div>
            <label className={label} htmlFor="floorNumber">
              階数
            </label>
            <input
              id="floorNumber"
              name="floorNumber"
              type="number"
              defaultValue={1}
              className={`${input} w-28`}
            />
          </div>
          <button type="submit" className={btnSecondary}>
            階を追加
          </button>
        </form>

        {floors.length === 0 ? (
          <p className="mt-3 text-sm text-muted">まだ階がありません。</p>
        ) : (
          <ul className="mt-3 divide-y divide-border">
            {floors.map((f) => (
              <li
                key={f.id}
                className="flex items-center justify-between py-2"
              >
                <span className="font-medium">{f.floorNumber}F</span>
                <span className="text-xs text-muted">
                  {f.imageUrl ? "フロア図あり" : "フロア図なし（テキスト表示）"}
                </span>
                <Link
                  href={`/admin/floors/${f.id}`}
                  className="text-sm text-accent hover:underline"
                >
                  図・ピン管理 →
                </Link>
                <form action={deleteFloor}>
                  <input type="hidden" name="id" value={f.id} />
                  <input
                    type="hidden"
                    name="buildingId"
                    value={building.id}
                  />
                  <button type="submit" className={btnDanger}>
                    削除
                  </button>
                </form>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className={card}>
        <h2 className="font-bold text-red-600">建物の削除</h2>
        <p className="mt-1 text-xs text-muted">
          この建物に紐づく階・自販機・取扱商品もすべて削除されます。
        </p>
        <form action={deleteBuilding} className="mt-3">
          <input type="hidden" name="id" value={building.id} />
          <button type="submit" className={btnDanger}>
            この建物を削除する
          </button>
        </form>
      </section>
    </div>
  );
}
