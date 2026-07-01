import Link from "next/link";
import { asc } from "drizzle-orm";
import { db } from "@/db";
import { buildings } from "@/db/schema";
import { NewMachineForm } from "./NewMachineForm";

export const dynamic = "force-dynamic";

export default async function NewMachineReportPage() {
  const buildingRows = await db
    .select({ id: buildings.id, name: buildings.name })
    .from(buildings)
    .orderBy(asc(buildings.sortOrder), asc(buildings.name));

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="text-sm">
        <Link href="/" className="text-accent hover:underline">
          ← トップ
        </Link>
      </div>
      <div>
        <h1 className="text-2xl font-bold">新しい自販機を報告</h1>
        <p className="mt-1 text-sm text-muted">
          マップにまだ無い自販機を見つけたら教えてください。管理者の承認後に反映されます。
        </p>
      </div>

      {buildingRows.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-card p-8 text-center text-sm text-muted">
          まだ建物が登録されていないため報告できません。
        </div>
      ) : (
        <div className="rounded-xl border border-border bg-card p-5">
          <NewMachineForm buildings={buildingRows} />
        </div>
      )}
    </div>
  );
}
