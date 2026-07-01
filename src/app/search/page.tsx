import type { Metadata } from "next";
import { getSearchRows } from "@/lib/queries";
import { SearchClient } from "./SearchClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "飲料で探す",
  description:
    "明治大学和泉キャンパスの自販機を、飲みたい商品名・ブランド・カテゴリから検索できます。",
};

export default async function SearchPage() {
  const rows = await getSearchRows();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">飲料で探す</h1>
        <p className="mt-1 text-sm text-muted">
          明治大学和泉キャンパスの自販機を、商品名・ブランド・カテゴリから探せます。
        </p>
      </div>
      <SearchClient rows={rows} />
    </div>
  );
}
