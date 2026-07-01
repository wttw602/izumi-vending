import Link from "next/link";
import { count, eq } from "drizzle-orm";
import { db } from "@/db";
import { buildings, machines, products, reports } from "@/db/schema";

export const dynamic = "force-dynamic";

async function countRows(
  table: typeof buildings | typeof machines | typeof products,
): Promise<number> {
  const [row] = await db.select({ c: count() }).from(table);
  return row?.c ?? 0;
}

export default async function AdminDashboardPage() {
  const [buildingCount, machineCount, productCount, pendingRow] =
    await Promise.all([
      countRows(buildings),
      countRows(machines),
      countRows(products),
      db
        .select({ c: count() })
        .from(reports)
        .where(eq(reports.status, "pending"))
        .then((r) => r[0]?.c ?? 0),
    ]);

  const stats = [
    { label: "建物", value: buildingCount, href: "/admin/buildings" },
    { label: "自販機", value: machineCount, href: "/admin/machines" },
    { label: "商品", value: productCount, href: "/admin/products" },
    {
      label: "未処理の報告",
      value: pendingRow,
      href: "/admin/reports",
      highlight: pendingRow > 0,
    },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold">ダッシュボード</h1>
      <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-4">
        {stats.map((s) => (
          <Link
            key={s.label}
            href={s.href}
            className={`rounded-xl border p-4 transition hover:shadow-sm ${
              s.highlight
                ? "border-accent bg-accent/5"
                : "border-border bg-card"
            }`}
          >
            <div className="text-sm text-muted">{s.label}</div>
            <div className="mt-1 text-3xl font-bold">{s.value}</div>
          </Link>
        ))}
      </div>

      <div className="mt-8">
        <h2 className="text-sm font-bold text-muted">クイックリンク</h2>
        <div className="mt-2 flex flex-wrap gap-2">
          <Link
            href="/admin/buildings"
            className="rounded-md border border-border bg-card px-3 py-2 text-sm hover:shadow-sm"
          >
            建物を追加
          </Link>
          <Link
            href="/admin/products"
            className="rounded-md border border-border bg-card px-3 py-2 text-sm hover:shadow-sm"
          >
            商品を追加
          </Link>
          <Link
            href="/admin/machines"
            className="rounded-md border border-border bg-card px-3 py-2 text-sm hover:shadow-sm"
          >
            自販機を追加
          </Link>
          <Link
            href="/"
            className="rounded-md border border-border bg-card px-3 py-2 text-sm hover:shadow-sm"
          >
            公開サイトを見る
          </Link>
        </div>
      </div>
    </div>
  );
}
