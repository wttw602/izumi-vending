import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  getBuildingBySlug,
  getFloorsForBuilding,
  getMachinesWithProducts,
} from "@/lib/queries";
import { MachineCard } from "@/components/MachineCard";
import FloorMapClient from "@/components/FloorMapClient";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const building = await getBuildingBySlug(slug);
  if (!building) return { title: "建物が見つかりません" };
  return {
    title: `${building.name} の自販機`,
    description: `明治大学和泉キャンパス ${building.name} の自販機の場所・取扱商品・価格。`,
    alternates: { canonical: `/buildings/${building.slug}` },
  };
}

export default async function BuildingPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ floor?: string }>;
}) {
  const { slug } = await params;
  const { floor } = await searchParams;

  const building = await getBuildingBySlug(slug);
  if (!building) notFound();

  const floors = await getFloorsForBuilding(building.id);

  const requested = floor ? Number(floor) : undefined;
  const selectedFloor =
    requested !== undefined && floors.some((f) => f.floorNumber === requested)
      ? requested
      : floors[0]?.floorNumber;

  const machines =
    selectedFloor === undefined
      ? []
      : await getMachinesWithProducts(building.id, selectedFloor);

  const currentFloor = floors.find((f) => f.floorNumber === selectedFloor);
  const showMap =
    currentFloor?.hasImage &&
    currentFloor.imageUrl &&
    currentFloor.width &&
    currentFloor.height;

  return (
    <div className="space-y-6">
      <div className="text-sm">
        <Link href="/" className="text-accent hover:underline">
          ← 建物一覧
        </Link>
      </div>

      <div>
        <h1 className="text-2xl font-bold">{building.name}</h1>
        {building.note && (
          <p className="mt-1 text-sm text-muted">{building.note}</p>
        )}
      </div>

      {floors.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-card p-8 text-center text-sm text-muted">
          この建物にはまだ自販機・階が登録されていません。
        </div>
      ) : (
        <>
          {/* 階タブ */}
          <div className="flex flex-wrap gap-2 border-b border-border pb-3">
            {floors.map((f) => {
              const active = f.floorNumber === selectedFloor;
              return (
                <Link
                  key={f.floorNumber}
                  href={`/buildings/${building.slug}?floor=${f.floorNumber}`}
                  scroll={false}
                  className={`rounded-full px-4 py-1.5 text-sm font-medium ${
                    active
                      ? "bg-accent text-accent-fg"
                      : "bg-card text-foreground hover:bg-background"
                  }`}
                >
                  {f.floorNumber}F
                </Link>
              );
            })}
          </div>

          {showMap && currentFloor && (
            <FloorMapClient
              imageUrl={currentFloor.imageUrl as string}
              width={currentFloor.width as number}
              height={currentFloor.height as number}
              machines={machines}
            />
          )}

          {machines.length === 0 ? (
            <p className="text-sm text-muted">
              {selectedFloor}F に自販機は登録されていません。
            </p>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {machines.map((m) => (
                <MachineCard
                  key={m.id}
                  machine={m}
                  heading={`${building.name} ${m.floorNumber}F`}
                />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
