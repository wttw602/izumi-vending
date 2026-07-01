import Link from "next/link";
import { notFound } from "next/navigation";
import { getMachineById } from "@/lib/queries";
import { MachineCard } from "@/components/MachineCard";

export const dynamic = "force-dynamic";

export default async function MachinePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const machineId = Number(id);
  if (!Number.isFinite(machineId)) notFound();

  const machine = await getMachineById(machineId);
  if (!machine) notFound();

  return (
    <div className="space-y-6">
      <div className="text-sm">
        <Link
          href={`/buildings/${machine.building.slug}?floor=${machine.floorNumber}`}
          className="text-accent hover:underline"
        >
          ← {machine.building.name} {machine.floorNumber}F
        </Link>
      </div>

      <h1 className="text-2xl font-bold">
        {machine.code ? `${machine.code}・` : ""}
        {machine.building.name} {machine.floorNumber}F の自販機
      </h1>

      <MachineCard machine={machine} showReportLink={false} />

      <div className="rounded-xl border border-border bg-card p-4">
        <h2 className="font-bold">情報が古い・違う？</h2>
        <p className="mt-1 text-sm text-muted">
          商品の入れ替えや価格の変更に気づいたら、報告してください（承認後に反映されます）。
        </p>
        <Link
          href={`/report/${machine.id}`}
          className="mt-3 inline-block rounded-md bg-accent px-4 py-2 text-sm font-medium text-accent-fg hover:opacity-90"
        >
          この自販機について報告する →
        </Link>
      </div>
    </div>
  );
}
