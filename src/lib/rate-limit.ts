import "server-only";
import { createHash } from "node:crypto";
import { headers } from "next/headers";
import { and, count, eq, gt } from "drizzle-orm";
import { db } from "@/db";
import { reports } from "@/db/schema";

/** リクエスト元IPのハッシュ（生IPは保存しない） */
export async function getClientIpHash(): Promise<string> {
  const h = await headers();
  const ip =
    h.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    h.get("x-real-ip") ||
    "unknown";
  const salt = process.env.IP_HASH_SALT ?? "salt";
  return createHash("sha256").update(`${ip}|${salt}`).digest("hex");
}

const WINDOW_MINUTES = 10;
const MAX_IN_WINDOW = 5;

/** 直近の投稿数が上限を超えていれば true（連投防止） */
export async function isRateLimited(ipHash: string): Promise<boolean> {
  // SQLite の CURRENT_TIMESTAMP は 'YYYY-MM-DD HH:MM:SS'(UTC) 形式
  const since = new Date(Date.now() - WINDOW_MINUTES * 60 * 1000)
    .toISOString()
    .replace("T", " ")
    .slice(0, 19);

  const [row] = await db
    .select({ c: count() })
    .from(reports)
    .where(
      and(eq(reports.reporterIpHash, ipHash), gt(reports.createdAt, since)),
    );

  return (row?.c ?? 0) >= MAX_IN_WINDOW;
}
