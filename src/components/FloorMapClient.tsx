"use client";

import dynamic from "next/dynamic";
import type { MachineWithProducts } from "@/lib/queries";

const FloorMap = dynamic(() => import("./FloorMap"), {
  ssr: false,
  loading: () => (
    <div className="flex h-[460px] items-center justify-center rounded-xl border border-border bg-card text-sm text-muted">
      フロア図を読み込み中…
    </div>
  ),
});

export default function FloorMapClient(props: {
  imageUrl: string;
  width: number;
  height: number;
  machines: MachineWithProducts[];
}) {
  return <FloorMap {...props} />;
}
