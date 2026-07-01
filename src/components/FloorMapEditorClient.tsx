"use client";

import dynamic from "next/dynamic";
import type { EditorMachine } from "./FloorMapEditor";

const FloorMapEditor = dynamic(() => import("./FloorMapEditor"), {
  ssr: false,
  loading: () => (
    <div className="flex h-[460px] items-center justify-center rounded-xl border border-border bg-card text-sm text-muted">
      エディタを読み込み中…
    </div>
  ),
});

export default function FloorMapEditorClient(props: {
  floorId: number;
  imageUrl: string;
  width: number;
  height: number;
  machines: EditorMachine[];
}) {
  return <FloorMapEditor {...props} />;
}
