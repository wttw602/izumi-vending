import Link from "next/link";
import { getBuildingsWithCounts } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const buildings = await getBuildingsWithCounts();

  return (
    <div className="space-y-6">
      <section>
        <h1 className="text-2xl font-bold">建物から探す</h1>
        <p className="mt-1 text-sm text-muted">
          明治大学和泉キャンパスの自販機マップ。建物を選ぶと、階ごとの自販機と取扱商品・価格が確認できます。
        </p>
      </section>

      {buildings.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-card p-8 text-center text-sm text-muted">
          まだ建物が登録されていません。
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {buildings.map((b) => (
            <Link
              key={b.id}
              href={`/buildings/${b.slug}`}
              className="group rounded-xl border border-border bg-card p-5 transition hover:border-accent hover:shadow-sm"
            >
              <div className="flex items-start justify-between gap-2">
                <h2 className="text-lg font-bold group-hover:text-accent">
                  {b.name}
                </h2>
                <span className="shrink-0 rounded-full bg-accent/10 px-2.5 py-0.5 text-xs font-medium text-accent">
                  自販機 {b.machineCount}
                </span>
              </div>
              {b.note && <p className="mt-1 text-sm text-muted">{b.note}</p>}
              <p className="mt-4 text-sm text-accent">階を見る →</p>
            </Link>
          ))}
        </div>
      )}

      <section className="rounded-xl border border-border bg-card p-5">
        <h2 className="font-bold">飲みたいものから探す</h2>
        <p className="mt-1 text-sm text-muted">
          商品名・ブランド・カテゴリから、取り扱っている自販機を探せます。
        </p>
        <Link
          href="/search"
          className="mt-3 inline-block rounded-md bg-accent px-4 py-2 text-sm font-medium text-accent-fg hover:opacity-90"
        >
          飲料で探す →
        </Link>
      </section>
    </div>
  );
}
