"use client";

import { useMemo } from "react";
import Link from "next/link";
import {
  MapContainer,
  ImageOverlay,
  Marker,
  Popup,
} from "react-leaflet";
import { CRS, divIcon, type LatLngBoundsExpression } from "leaflet";
import "leaflet/dist/leaflet.css";
import type { MachineWithProducts } from "@/lib/queries";
import { categoryLabel } from "@/lib/categories";

const pinIcon = divIcon({
  className: "",
  html: `<div style="transform:translate(-50%,-100%);font-size:26px;line-height:1;filter:drop-shadow(0 1px 1px rgba(0,0,0,.4))">📍</div>`,
  iconSize: [0, 0],
  iconAnchor: [0, 0],
});

export default function FloorMap({
  imageUrl,
  width,
  height,
  machines,
}: {
  imageUrl: string;
  width: number;
  height: number;
  machines: MachineWithProducts[];
}) {
  const bounds = useMemo<LatLngBoundsExpression>(
    () => [
      [0, 0],
      [height, width],
    ],
    [width, height],
  );

  return (
    <MapContainer
      crs={CRS.Simple}
      bounds={bounds}
      minZoom={-4}
      maxZoom={2}
      scrollWheelZoom
      style={{ height: 460, width: "100%", borderRadius: 12 }}
    >
      <ImageOverlay url={imageUrl} bounds={bounds} />
      {machines
        .filter((m) => m.x != null && m.y != null)
        .map((m) => (
          <Marker
            key={m.id}
            position={[height - (m.y as number), m.x as number]}
            icon={pinIcon}
          >
            <Popup>
              <div className="min-w-40">
                <div className="font-bold">
                  {m.locationNote ?? "自販機"}
                </div>
                {m.products.length === 0 ? (
                  <p className="mt-1 text-xs text-gray-500">
                    商品未登録
                  </p>
                ) : (
                  <ul className="mt-1 space-y-0.5">
                    {m.products.map((p) => (
                      <li
                        key={p.machineProductId}
                        className="flex justify-between gap-3 text-xs"
                      >
                        <span>
                          {p.name}
                          <span className="ml-1 text-gray-400">
                            {categoryLabel(p.category)}
                          </span>
                        </span>
                        <span className="font-medium">
                          {p.price != null ? `¥${p.price}` : "—"}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
                <Link
                  href={`/machines/${m.id}`}
                  className="mt-1 inline-block text-xs text-emerald-600 underline"
                >
                  詳細を見る
                </Link>
              </div>
            </Popup>
          </Marker>
        ))}
    </MapContainer>
  );
}
