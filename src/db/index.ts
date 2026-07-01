import { createClient } from "@libsql/client";
import { drizzle } from "drizzle-orm/libsql";
import * as schema from "./schema";

// 開発時は TURSO_DATABASE_URL 未設定でもローカルの SQLite ファイルで動く。
// 本番(Vercel)では TURSO_DATABASE_URL + TURSO_AUTH_TOKEN を設定して Turso を使う。
const url = process.env.TURSO_DATABASE_URL || "file:local.db";
const authToken = process.env.TURSO_AUTH_TOKEN || undefined;

const client = createClient({ url, authToken });

export const db = drizzle(client, { schema });
export { schema };
