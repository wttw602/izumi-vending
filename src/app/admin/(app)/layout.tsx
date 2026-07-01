import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { logoutAction } from "./actions";

const navItems = [
  { href: "/admin", label: "ダッシュボード" },
  { href: "/admin/reports", label: "報告" },
  { href: "/admin/buildings", label: "建物" },
  { href: "/admin/machines", label: "自販機" },
  { href: "/admin/products", label: "商品マスタ" },
];

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireAdmin();

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center gap-2 border-b border-border pb-3">
        <span className="mr-2 text-sm font-bold text-muted">管理</span>
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="rounded-md px-3 py-1.5 text-sm hover:bg-card"
          >
            {item.label}
          </Link>
        ))}
        <form action={logoutAction} className="ml-auto">
          <button
            type="submit"
            className="rounded-md px-3 py-1.5 text-sm text-muted hover:bg-card"
          >
            ログアウト
          </button>
        </form>
      </div>
      {children}
    </div>
  );
}
