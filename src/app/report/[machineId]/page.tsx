import Link from "next/link";
import { notFound } from "next/navigation";
import { asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { buildings, machines, products } from "@/db/schema";
import { ProductChangeForm } from "./ProductChangeForm";

export const dynamic = "force-dynamic";

export default async function ProductChangeReportPage({
  params,
}: {
  params: Promise<{ machineId: string }>;
}) {
  const { machineId: machineIdStr } = await params;
  const machineId = Number(machineIdStr);
  if (!Number.isFinite(machineId)) notFound();

  const [machine] = await db
    .select({
      id: machines.id,
      floorNumber: machines.floorNumber,
      locationNote: machines.locationNote,
      buildingName: buildings.name,
    })
    .from(machines)
    .innerJoin(buildings, eq(machines.buildingId, buildings.id))
    .where(eq(machines.id, machineId));
  if (!machine) notFound();

  const productRows = await db
    .select({ id: products.id, name: products.name, brand: products.brand })
    .from(products)
    .orderBy(asc(products.name));

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="text-sm">
        <Link
          href={`/machines/${machine.id}`}
          className="text-accent hover:underline"
        >
          ← 自販機のページ
        </Link>
      </div>
      <div>
        <h1 className="text-2xl font-bold">商品の入れ替え・価格を報告</h1>
        <p className="mt-1 text-sm text-muted">
          {machine.buildingName} {machine.floorNumber}F
          {machine.locationNote ? ` ・ ${machine.locationNote}` : ""}
        </p>
      </div>

      <div className="rounded-xl border border-border bg-card p-5">
        <ProductChangeForm machineId={machine.id} products={productRows} />
      </div>
    </div>
  );
}
