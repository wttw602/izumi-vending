"use server";

import { redirect } from "next/navigation";
import { login } from "@/lib/auth";

export async function loginAction(
  _prev: string | null,
  formData: FormData,
): Promise<string | null> {
  const password = String(formData.get("password") ?? "");
  const ok = await login(password);
  if (!ok) {
    return "パスワードが違います。";
  }
  redirect("/admin");
}
