"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  MapContainer,
  ImageOverlay,
  Marker,
  useMapEvents,
} from "react-leaflet";
import { CRS, divIcon, type LatLngBoundsExpression } from "leaflet";
import "leaflet/dist/leaflet.css";
import { updateMachinePosition } from "@/app/admin/(app)/floors/actions";

export type EditorMachine = {
  id: number;
  locationNote: string | null;
  x: number | null;
  y: number | null;
};

const pinIcon = (active: boolean) =>
  divIcon({
    className: "",
    html: `<div style="transform:translate(-50%,-100%);font-size:26px;line-height:1;filter:drop-shadow(0 1px 1px rgba(0,0,0,.4));${
      active ? "" : "opacity:.6"
    }">📍</div>`,
    iconSize: [0, 0],
    iconAnchor: [0, 0],
  });

function ClickCapture({ onPick }: { onPick: (x: number, y: number) => void }) {
  useMapEvents({
    click(e) {
      onPick(e.latlng.lng, e.latlng.lat);
    },
  });
  return null;
}

export default function FloorMapEditor({
  floorId,
  imageUrl,
  width,
  height,
  machines,
}: {
  floorId: number;
  imageUrl: string;
  width: number;
  height: number;
  machines: EditorMachine[];
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [selectedId, setSelectedId] = useState<number | null>(
    machines[0]?.id ?? null,
  );

  const bounds: LatLngBoundsExpression = [
    [0, 0],
    [height, width],
  ];

  function handlePick(lng: number, lat: number) {
    if (selectedId == null) return;
    // lat は下からの座標 → 上からのピクセル y に変換
    const x = Math.round(lng);
    const y = Math.round(height - lat);
    const fd = new FormData();
    fd.set("machineId", String(selectedId));
    fd.set("floorId", String(floorId));
    fd.set("x", String(x));
    fd.set("y", String(y));
    startTransition(async () => {
      await updateMachinePosition(fd);
      router.refresh();
    });
  }

  return (
    <div className="grid gap-3 lg:grid-cols-[1fr_220px]">
      <MapContainer
        crs={CRS.Simple}
        bounds={bounds}
        minZoom={-4}
        maxZoom={2}
        scrollWheelZoom
        style={{ height: 460, width: "100%", borderRadius: 12 }}
      >
        <ImageOverlay url={imageUrl} bounds={bounds} />
        <ClickCapture onPick={handlePick} />
        {machines
          .filter((m) => m.x != null && m.y != null)
          .map((m) => (
            <Marker
              key={m.id}
              position={[height - (m.y as number), m.x as number]}
              icon={pinIcon(m.id === selectedId)}
            />
          ))}
      </MapContainer>

      <div className="space-y-2">
        <p className="text-xs text-muted">
          配置する自販機を選び、地図をクリックしてピンを置きます。
          {isPending && " 保存中…"}
        </p>
        <ul className="space-y-1">
          {machines.map((m) => (
            <li key={m.id}>
              <button
                type="button"
                onClick={() => setSelectedId(m.id)}
                className={`w-full rounded-md border px-3 py-2 text-left text-sm ${
                  m.id === selectedId
                    ? "border-accent bg-accent/5"
                    : "border-border bg-card"
                }`}
              >
                <span className="font-medium">
                  {m.locationNote ?? `自販機 #${m.id}`}
                </span>
                <span className="ml-2 text-xs text-muted">
                  {m.x != null && m.y != null ? "配置済" : "未配置"}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
