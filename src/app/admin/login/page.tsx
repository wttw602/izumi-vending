"use client";

import { useActionState } from "react";
import { loginAction } from "./actions";

export default function AdminLoginPage() {
  const [error, action, pending] = useActionState(loginAction, null);

  return (
    <div className="mx-auto mt-10 max-w-sm">
      <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
        <h1 className="text-xl font-bold">管理者ログイン</h1>
        <p className="mt-1 text-sm text-muted">
          このページは管理者専用です。
        </p>
        <form action={action} className="mt-5 space-y-4">
          <div>
            <label htmlFor="password" className="block text-sm font-medium">
              パスワード
            </label>
            <input
              id="password"
              name="password"
              type="password"
              autoFocus
              required
              className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 outline-none focus:border-accent"
            />
          </div>
          {error && (
            <p className="text-sm text-red-600" aria-live="polite">
              {error}
            </p>
          )}
          <button
            type="submit"
            disabled={pending}
            className="w-full rounded-md bg-accent px-4 py-2 font-medium text-accent-fg hover:opacity-90 disabled:opacity-50"
          >
            {pending ? "確認中…" : "ログイン"}
          </button>
        </form>
      </div>
    </div>
  );
}
