"use client";

import { useActionState } from "react";
import { submitProductChangeReport } from "../actions";
import { initialReportState } from "@/lib/report-types";
import { input, label, btnPrimary } from "@/lib/ui";

type ProductOption = { id: number; name: string; brand: string | null };

export function ProductChangeForm({
  machineId,
  products,
}: {
  machineId: number;
  products: ProductOption[];
}) {
  const [state, action, pending] = useActionState(
    submitProductChangeReport,
    initialReportState,
  );

  if (state.status === "success") {
    return (
      <div className="rounded-xl border border-accent bg-accent/5 p-6 text-center">
        <p className="font-medium">{state.message}</p>
        <a
          href={`/machines/${machineId}`}
          className="mt-3 inline-block text-sm text-accent underline"
        >
          自販機のページに戻る
        </a>
      </div>
    );
  }

  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="machineId" value={machineId} />
      {/* ハニーポット */}
      <div
        aria-hidden="true"
        style={{ position: "absolute", left: "-9999px" }}
      >
        <label htmlFor="website">Website</label>
        <input id="website" name="website" tabIndex={-1} autoComplete="off" />
      </div>

      <div>
        <label className={label} htmlFor="action">
          報告の種類 <span className="text-red-500">*</span>
        </label>
        <select id="action" name="action" required className={input}>
          <option value="added">商品が追加された</option>
          <option value="removed">商品が無くなった</option>
          <option value="price_change">価格が変わった</option>
        </select>
      </div>

      <div>
        <label className={label} htmlFor="productId">
          商品（一覧から選択）
        </label>
        <select id="productId" name="productId" className={input}>
          <option value="">選択しない</option>
          {products.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
              {p.brand ? `（${p.brand}）` : ""}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className={label} htmlFor="productName">
          または 商品名を入力（一覧に無い場合）
        </label>
        <input
          id="productName"
          name="productName"
          placeholder="例: 午後の紅茶 ミルクティー"
          className={input}
        />
      </div>

      <div>
        <label className={label} htmlFor="price">
          価格（追加・価格変更の場合）
        </label>
        <input
          id="price"
          name="price"
          type="number"
          placeholder="130"
          className={`${input} w-32`}
        />
      </div>

      <div>
        <label className={label} htmlFor="comment">
          補足コメント（任意）
        </label>
        <textarea id="comment" name="comment" rows={3} className={input} />
      </div>

      <div>
        <label className={label} htmlFor="photo">
          写真（任意）
        </label>
        <input
          id="photo"
          name="photo"
          type="file"
          accept="image/*"
          className="mt-1 block w-full text-sm text-muted"
        />
      </div>

      {(state.status === "error" || state.status === "rate_limited") && (
        <p className="text-sm text-red-600" aria-live="polite">
          {state.message}
        </p>
      )}

      <button type="submit" disabled={pending} className={btnPrimary}>
        {pending ? "送信中…" : "報告を送信する"}
      </button>
    </form>
  );
}
