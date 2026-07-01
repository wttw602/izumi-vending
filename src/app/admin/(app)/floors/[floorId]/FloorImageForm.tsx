"use client";

import { useState } from "react";
import { setFloorImage, clearFloorImage } from "../actions";
import { input, label, btnPrimary, btnDanger } from "@/lib/ui";

function measure(src: string): Promise<{ w: number; h: number }> {
  return new Promise((resolve, reject) => {
    const img = new window.Image();
    img.onload = () =>
      resolve({ w: img.naturalWidth, h: img.naturalHeight });
    img.onerror = reject;
    img.src = src;
  });
}

export function FloorImageForm({
  floorId,
  currentImageUrl,
  currentWidth,
  currentHeight,
}: {
  floorId: number;
  currentImageUrl: string | null;
  currentWidth: number | null;
  currentHeight: number | null;
}) {
  const [dims, setDims] = useState<{ w: number; h: number } | null>(
    currentWidth && currentHeight
      ? { w: currentWidth, h: currentHeight }
      : null,
  );
  const [preview, setPreview] = useState<string | null>(currentImageUrl);
  const [error, setError] = useState<string | null>(null);

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    const url = URL.createObjectURL(file);
    try {
      const d = await measure(url);
      setDims(d);
      setPreview(url);
    } catch {
      setError("画像を読み込めませんでした。");
    }
  }

  async function handleUrlBlur(e: React.FocusEvent<HTMLInputElement>) {
    const url = e.target.value.trim();
    if (!url) return;
    setError(null);
    try {
      const d = await measure(url);
      setDims(d);
      setPreview(url);
    } catch {
      setError("URLの画像を読み込めませんでした。");
    }
  }

  return (
    <div className="space-y-3">
      <form action={setFloorImage} className="space-y-3">
        <input type="hidden" name="floorId" value={floorId} />
        <input type="hidden" name="width" value={dims?.w ?? ""} />
        <input type="hidden" name="height" value={dims?.h ?? ""} />

        <div>
          <label className={label} htmlFor="file">
            画像ファイルをアップロード
          </label>
          <input
            id="file"
            name="file"
            type="file"
            accept="image/*"
            onChange={handleFile}
            className="mt-1 block w-full text-sm text-muted"
          />
        </div>

        <div>
          <label className={label} htmlFor="imageUrl">
            または 画像URLを指定
          </label>
          <input
            id="imageUrl"
            name="imageUrl"
            defaultValue={currentImageUrl ?? ""}
            onBlur={handleUrlBlur}
            placeholder="https://... または /sample-floor.svg"
            className={input}
          />
        </div>

        {dims && (
          <p className="text-xs text-muted">
            画像サイズ: {dims.w} × {dims.h} px
          </p>
        )}
        {error && <p className="text-sm text-red-600">{error}</p>}

        <button type="submit" className={btnPrimary} disabled={!dims}>
          フロア図を設定
        </button>
      </form>

      {preview && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={preview}
          alt="フロア図プレビュー"
          className="max-h-64 rounded-lg border border-border"
        />
      )}

      {currentImageUrl && (
        <form action={clearFloorImage}>
          <input type="hidden" name="floorId" value={floorId} />
          <button type="submit" className={btnDanger}>
            フロア図を削除
          </button>
        </form>
      )}
    </div>
  );
}
