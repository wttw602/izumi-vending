import { NextResponse, type NextRequest } from "next/server";
import { isAdmin } from "@/lib/auth";
import { getBeverageSuggestions } from "@/lib/beverage-catalog";

// 商品登録フォームのオートコンプリート用サジェストAPI（管理者限定）
// GET /api/beverage-catalog?q=コーラ
export async function GET(request: NextRequest) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const q = request.nextUrl.searchParams.get("q") ?? "";
  const items = await getBeverageSuggestions(q);
  return NextResponse.json({ items });
}
