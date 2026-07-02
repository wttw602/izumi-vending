"use client";

import { useEffect, useRef, useState } from "react";
import { createProduct } from "./actions";
import { CATEGORIES } from "@/lib/categories";
import { CONTAINERS } from "@/lib/attributes";
import { input, label, btnPrimary } from "@/lib/ui";

interface Suggestion {
  name: string;
  brand: string | null;
  maker: string | null;
  category: string | null;
  container: string | null;
  sizeMl: number | null;
  imageUrl: string | null;
}

export default function ProductCreateForm() {
  const [name, setName] = useState("");
  const [brand, setBrand] = useState("");
  const [category, setCategory] = useState("");
  const [container, setContainer] = useState("");
  const [sizeMl, setSizeMl] = useState("");
  const [imageUrl, setImageUrl] = useState("");

  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [open, setOpen] = useState(false);
  // 候補選択直後の入力変化ではフェッチしないためのフラグ
  const skipFetch = useRef(false);

  useEffect(() => {
    if (skipFetch.current) {
      skipFetch.current = false;
      return;
    }
    const q = name.trim();
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      if (q.length < 1) {
        setSuggestions([]);
        setOpen(false);
        return;
      }
      try {
        const res = await fetch(
          `/api/beverage-catalog?q=${encodeURIComponent(q)}`,
          { signal: controller.signal },
        );
        if (!res.ok) return;
        const data = (await res.json()) as { items: Suggestion[] };
        setSuggestions(data.items ?? []);
        setOpen((data.items ?? []).length > 0);
      } catch {
        /* abort / network: 無視 */
      }
    }, 250);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [name]);

  function applySuggestion(s: Suggestion) {
    skipFetch.current = true;
    setName(s.name);
    // 候補に値がある項目のみ上書き（無い項目は手入力を尊重）
    if (s.brand != null) setBrand(s.brand);
    if (s.category != null) setCategory(s.category);
    if (s.container != null) setContainer(s.container);
    if (s.sizeMl != null) setSizeMl(String(s.sizeMl));
    if (s.imageUrl != null) setImageUrl(s.imageUrl);
    setOpen(false);
    setSuggestions([]);
  }

  return (
    <form action={createProduct} className="mt-3 grid gap-3 sm:grid-cols-2">
      <div className="relative">
        <label className={label} htmlFor="name">
          商品名 <span className="text-red-500">*</span>
        </label>
        <input
          id="name"
          name="name"
          required
          autoComplete="off"
          className={input}
          value={name}
          onChange={(e) => setName(e.target.value)}
          onFocus={() => suggestions.length > 0 && setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 150)}
        />
        {open && suggestions.length > 0 && (
          <ul className="absolute left-0 right-0 z-10 mt-1 max-h-72 overflow-auto rounded-md border border-border bg-card shadow-lg">
            {suggestions.map((s, i) => (
              <li key={`${s.name}-${i}`}>
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => applySuggestion(s)}
                  className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm hover:bg-background"
                >
                  {s.imageUrl && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={s.imageUrl}
                      alt=""
                      className="h-8 w-8 shrink-0 object-contain"
                    />
                  )}
                  <span className="min-w-0">
                    <span className="block truncate font-medium">{s.name}</span>
                    <span className="block truncate text-xs text-muted">
                      {[s.maker, s.category].filter(Boolean).join(" ・ ")}
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
      <div>
        <label className={label} htmlFor="brand">
          ブランド（任意）
        </label>
        <input
          id="brand"
          name="brand"
          className={input}
          value={brand}
          onChange={(e) => setBrand(e.target.value)}
        />
      </div>
      <div>
        <label className={label} htmlFor="category">
          カテゴリ
        </label>
        <select
          id="category"
          name="category"
          className={input}
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          <option value="">未分類</option>
          {CATEGORIES.map((c) => (
            <option key={c.value} value={c.value}>
              {c.label}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className={label} htmlFor="container">
          容器
        </label>
        <select
          id="container"
          name="container"
          className={input}
          value={container}
          onChange={(e) => setContainer(e.target.value)}
        >
          <option value="">未設定</option>
          {CONTAINERS.map((c) => (
            <option key={c.value} value={c.value}>
              {c.label}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className={label} htmlFor="sizeMl">
          サイズ（ml）
        </label>
        <input
          id="sizeMl"
          name="sizeMl"
          type="number"
          placeholder="500"
          className={input}
          value={sizeMl}
          onChange={(e) => setSizeMl(e.target.value)}
        />
      </div>
      <div>
        <label className={label} htmlFor="imageUrl">
          画像URL（任意）
        </label>
        <input
          id="imageUrl"
          name="imageUrl"
          className={input}
          value={imageUrl}
          onChange={(e) => setImageUrl(e.target.value)}
        />
      </div>
      <div className="sm:col-span-2">
        <button type="submit" className={btnPrimary}>
          追加する
        </button>
      </div>
    </form>
  );
}
