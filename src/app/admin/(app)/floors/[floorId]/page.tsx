import Link from "next/link";
import { notFound } from "next/navigation";
import { and, asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { buildings, floorMaps, machines } from "@/db/schema";
import { FloorImageForm } from "./FloorImageForm";
import FloorMapEditorClient from "@/components/FloorMapEditorClient";
import { card } from "@/lib/ui";

export const dynamic = "force-dynamic";

export default async function AdminFloorPage({
  params,
}: {
  params: Promise<{ floorId: string }>;
}) {
  const { floorId: floorIdStr } = await params;
  const floorId = Number(floorIdStr);
  if (!Number.isFinite(floorId)) notFound();

  const [floor] = await db
    .select()
    .from(floorMaps)
    .where(eq(floorMaps.id, floorId));
  if (!floor) notFound();

  const [building] = await db
    .select()
    .from(buildings)
    .where(eq(buildings.id, floor.buildingId));
  if (!building) notFound();

  const floorMachines = await db
    .select({
      id: machines.id,
      locationNote: machines.locationNote,
      x: machines.x,
      y: machines.y,
    })
    .from(machines)
    .where(
      and(
        eq(machines.buildingId, floor.buildingId),
        eq(machines.floorNumber, floor.floorNumber),
      ),
    )
    .orderBy(asc(machines.id));

  const hasImage = !!(floor.imageUrl && floor.width && floor.height);

  return (
    <div className="space-y-6">
      <div className="text-sm">
        <Link
          href={`/admin/buildings/${building.id}`}
          className="text-accent hover:underline"
        >
          ← {building.name} の編集
        </Link>
      </div>
      <h1 className="text-2xl font-bold">
        {building.name} {floor.floorNumber}F のフロア図
      </h1>

      <section className={card}>
        <h2 className="font-bold">フロア図の画像</h2>
        <p className="mt-1 text-xs text-muted">
          見取り図の画像を設定すると、公開ページで自販機ピンを地図上に表示できます。
        </p>
        <div className="mt-3">
          <FloorImageForm
            floorId={floor.id}
            currentImageUrl={floor.imageUrl}
            currentWidth={floor.width}
            currentHeight={floor.height}
          />
        </div>
      </section>

      <section className={card}>
        <h2 className="font-bold">自販機のピン配置</h2>
        {!hasImage ? (
          <p className="mt-2 text-sm text-muted">
            先にフロア図の画像を設定してください。
          </p>
        ) : floorMachines.length === 0 ? (
          <p className="mt-2 text-sm text-muted">
            この階に自販機がありません。先に自販機を登録してください。
          </p>
        ) : (
          <div className="mt-3">
            <FloorMapEditorClient
              floorId={floor.id}
              imageUrl={floor.imageUrl as string}
              width={floor.width as number}
              height={floor.height as number}
              machines={floorMachines}
            />
          </div>
        )}
      </section>
    </div>
  );
}
