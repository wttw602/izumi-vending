import Link from "next/link";
import { asc } from "drizzle-orm";
import { db } from "@/db";
import { buildings } from "@/db/schema";
import { createBuilding } from "./actions";
import { input, label, btnPrimary, card } from "@/lib/ui";

export const dynamic = "force-dynamic";

export default async function AdminBuildingsPage() {
  const rows = await db
    .select()
    .from(buildings)
    .orderBy(asc(buildings.sortOrder), asc(buildings.name));

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">建物</h1>

      <section className={card}>
        <h2 className="font-bold">建物を追加</h2>
        <form action={createBuilding} className="mt-3 grid gap-3 sm:grid-cols-2">
          <div>
            <label className={label} htmlFor="name">
              建物名 <span className="text-red-500">*</span>
            </label>
            <input id="name" name="name" required className={input} />
          </div>
          <div>
            <label className={label} htmlFor="slug">
              スラッグ（URL用・省略可）
            </label>
            <input
              id="slug"
              name="slug"
              placeholder="例: library（空欄なら自動生成）"
              className={input}
            />
          </div>
          <div>
            <label className={label} htmlFor="note">
              メモ（任意）
            </label>
            <input id="note" name="note" className={input} />
          </div>
          <div>
            <label className={label} htmlFor="sortOrder">
              表示順（小さいほど先）
            </label>
            <input
              id="sortOrder"
              name="sortOrder"
              type="number"
              defaultValue={0}
              className={input}
            />
          </div>
          <div className="sm:col-span-2">
            <button type="submit" className={btnPrimary}>
              追加する
            </button>
          </div>
        </form>
      </section>

      <section className={card}>
        <h2 className="font-bold">登録済みの建物（{rows.length}）</h2>
        {rows.length === 0 ? (
          <p className="mt-3 text-sm text-muted">
            まだ建物がありません。上のフォームから追加してください。
          </p>
        ) : (
          <ul className="mt-3 divide-y divide-border">
            {rows.map((b) => (
              <li
                key={b.id}
                className="flex items-center justify-between py-3"
              >
                <div>
                  <div className="font-medium">{b.name}</div>
                  <div className="text-xs text-muted">
                    /{b.slug}
                    {b.note ? ` ・ ${b.note}` : ""}
                  </div>
                </div>
                <Link
                  href={`/admin/buildings/${b.id}`}
                  className="text-sm text-accent hover:underline"
                >
                  編集・階の管理 →
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
