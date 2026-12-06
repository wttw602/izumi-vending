# 明治大学和泉キャンパス 自販機マップ (izumivending)

明治大学和泉キャンパスの自販機の「場所」と「取扱商品・価格」をまとめ、**地図（建物→階）** と **飲料視点の検索** の両方からたどれる学内向け非営利サイト（大学公式ではありません）。閲覧者からの新規発見・入れ替え報告を承認制で受け付ける。

対象建物: メディア棟 / LS（和泉ラーニングスクエア）/ 食堂 / 図書館 / 学生会館 / 体育館 / その他。

## 技術スタック

- **Next.js 16**（App Router / TypeScript）
- **Tailwind CSS v4**
- **Turso（libSQL）+ Drizzle ORM** — 開発時は自動でローカル `local.db` を使用
- **Leaflet / react-leaflet** — フロア図は `CRS.Simple`（画像ピクセル座標、GPS不要）
- **Vercel Blob** — 報告写真・フロア図画像のアップロード
- 認証: パスワード + HMAC署名Cookie（`jose`）
- 連投防止: IPハッシュ + ハニーポット

## セットアップ（開発）

```bash
npm install
cp .env.example .env.local   # ADMIN_PASSWORD / SESSION_SECRET を必ず自分の値に書き換える
npm run db:generate          # スキーマからマイグレーションSQLを生成（初回のみ/変更時）
npm run db:migrate           # ローカルDBに適用
npm run db:seed              # サンプルデータ投入（任意）
npm run dev                  # http://localhost:3000
```

開発時は `TURSO_DATABASE_URL` を空にしておくと、ローカルの `local.db`（SQLiteファイル）で動作する。Turso アカウントは不要。

- 公開サイト: `/`
- 管理画面: `/admin`（`.env.local` に設定した `ADMIN_PASSWORD` でログイン。デフォルト値はなく、未設定だとログインできない）

## 環境変数

| 変数 | 用途 |
| --- | --- |
| `TURSO_DATABASE_URL` | Turso のDB URL（空ならローカル `file:local.db`） |
| `TURSO_AUTH_TOKEN` | Turso の認証トークン（本番のみ） |
| `ADMIN_PASSWORD` | `/admin` ログインパスワード |
| `SESSION_SECRET` | セッションCookie署名鍵（`openssl rand -base64 32`） |
| `BLOB_READ_WRITE_TOKEN` | Vercel Blob トークン（写真アップロード。未設定なら写真はスキップ） |
| `IP_HASH_SALT` | 連投防止のIPハッシュ用ソルト |
| `NEXT_PUBLIC_SITE_URL` | 公開URL。SEO（sitemap / OGP / canonical）に使用。未設定なら localhost |

### SEO（検索エンジン対応）

- 全ページに `明治大学和泉キャンパス` を含むタイトル・説明・OGP を設定済み。
- `/robots.txt`（`/admin`・`/report` は除外）と `/sitemap.xml`（建物ページを動的に列挙）を自動生成。
- 本番デプロイ時に `NEXT_PUBLIC_SITE_URL` に実URLを設定すると、sitemap と canonical が正しいURLになり検索エンジンにインデックスされる。デプロイ後は Google Search Console に sitemap を登録すると反映が早い。

## DB コマンド

| コマンド | 内容 |
| --- | --- |
| `npm run db:generate` | `src/db/schema.ts` からマイグレーションSQLを生成 |
| `npm run db:migrate` | マイグレーションをDBに適用 |
| `npm run db:push` | スキーマを直接DBへ反映（プロトタイピング用） |
| `npm run db:studio` | Drizzle Studio を起動 |
| `npm run db:seed` | サンプルデータを投入（既存データはクリア） |

## デプロイ（Vercel + Turso + Blob）

1. **Turso** でDBを作成し、URL と authToken を取得。
2. **Vercel** にプロジェクトを作成し、環境変数を設定（`TURSO_DATABASE_URL` / `TURSO_AUTH_TOKEN` / `ADMIN_PASSWORD` / `SESSION_SECRET` / `IP_HASH_SALT`）。
3. Vercel の Storage で **Blob** を作成し、`BLOB_READ_WRITE_TOKEN` を設定。
4. 初回のみ本番DBへマイグレーション適用:
   ```bash
   TURSO_DATABASE_URL=... TURSO_AUTH_TOKEN=... npm run db:migrate
   ```
5. デプロイ。

## 使い方の流れ

1. `/admin` にログイン → **建物** を登録 → 各建物に **階** を追加。
2. **商品マスタ** に飲料を登録。
3. **自販機** を登録し、各自販機に取扱商品と価格を設定。
4. （任意）各階に **フロア図画像** をアップロードし、地図上に自販機ピンを配置。
5. 公開サイトで建物→階→自販機、または飲料検索から閲覧。
6. 閲覧者の **報告** は `/admin/reports` で承認/却下。承認するとデータへ反映。

## ディレクトリ構成（主要）

```
src/
  db/            スキーマ・接続・マイグレーション・シード
  lib/           認証・クエリ・レート制限・Blob・UI定数
  components/    MachineCard / FloorMap(+Client) / FloorMapEditor(+Client)
  app/
    (公開)        page.tsx, buildings/[slug], machines/[id], search, report/*
    admin/
      login/         ログイン（認証ゲート外）
      (app)/         認証必須の管理画面（layout.tsx でゲート）
```

学内向け非営利利用。Vercel Hobby プランの制約内で動作するよう設計。
