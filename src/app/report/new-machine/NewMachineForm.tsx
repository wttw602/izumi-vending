"use client";

import { useActionState } from "react";
import Link from "next/link";
import { submitNewMachineReport } from "../actions";
import { initialReportState } from "@/lib/report-types";
import { input, label, btnPrimary } from "@/lib/ui";

type BuildingOption = { id: number; name: string };

export function NewMachineForm({
  buildings,
}: {
  buildings: BuildingOption[];
}) {
  const [state, action, pending] = useActionState(
    submitNewMachineReport,
    initialReportState,
  );

  if (state.status === "success") {
    return (
      <div className="rounded-xl border border-accent bg-accent/5 p-6 text-center">
        <p className="font-medium">{state.message}</p>
        <Link
          href="/"
          className="mt-3 inline-block text-sm text-accent underline"
        >
          トップに戻る
        </Link>
      </div>
    );
  }

  return (
    <form action={action} className="space-y-4">
      {/* ハニーポット（人間には非表示） */}
      <div
        aria-hidden="true"
        style={{ position: "absolute", left: "-9999px" }}
      >
        <label htmlFor="website">Website</label>
        <input id="website" name="website" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className={label} htmlFor="buildingId">
            建物 <span className="text-red-500">*</span>
          </label>
          <select id="buildingId" name="buildingId" required className={input}>
            {buildings.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className={label} htmlFor="floorNumber">
            階数 <span className="text-red-500">*</span>
          </label>
          <input
            id="floorNumber"
            name="floorNumber"
            type="number"
            defaultValue={1}
            required
            className={input}
          />
        </div>
      </div>

      <div>
        <label className={label} htmlFor="locationNote">
          設置場所のメモ（例: 1F エレベーター横）
        </label>
        <input id="locationNote" name="locationNote" className={input} />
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
