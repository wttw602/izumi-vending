import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
const siteName = "明治大学和泉キャンパス 自販機マップ";
const siteDescription =
  "明治大学和泉キャンパス（メディア棟・LS・食堂・図書館・学生会館・体育館ほか）の自販機の場所と取扱商品・価格をまとめた学内向けマップ・検索サイト。";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: siteName,
    template: `%s | ${siteName}`,
  },
  description: siteDescription,
  keywords: [
    "明治大学",
    "和泉キャンパス",
    "自販機",
    "自動販売機",
    "飲み物",
    "マップ",
    "メディア棟",
    "図書館",
    "食堂",
  ],
  applicationName: siteName,
  robots: { index: true, follow: true },
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "ja_JP",
    url: siteUrl,
    siteName,
    title: siteName,
    description: siteDescription,
  },
  twitter: {
    card: "summary",
    title: siteName,
    description: siteDescription,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja" className="h-full antialiased">
      <body className="min-h-full flex flex-col">
        <header className="border-b border-border bg-card">
          <nav className="mx-auto flex max-w-5xl flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
            <Link
              href="/"
              className="text-base font-bold leading-tight tracking-tight sm:text-lg"
            >
              🥤 明治大学和泉キャンパス 自販機マップ
            </Link>
            <div className="flex shrink-0 items-center gap-1 text-sm">
              <Link
                href="/"
                className="whitespace-nowrap rounded-md px-3 py-1.5 hover:bg-background"
              >
                マップ
              </Link>
              <Link
                href="/search"
                className="whitespace-nowrap rounded-md px-3 py-1.5 hover:bg-background"
              >
                飲料で探す
              </Link>
              <Link
                href="/report/new-machine"
                className="whitespace-nowrap rounded-md bg-accent px-3 py-1.5 font-medium text-accent-fg hover:opacity-90"
              >
                報告する
              </Link>
            </div>
          </nav>
        </header>
        <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6">
          {children}
        </main>
        <footer className="border-t border-border bg-card">
          <div className="mx-auto max-w-5xl px-4 py-4 text-xs text-muted">
            明治大学和泉キャンパスの学内向け非営利サイト（大学公式ではありません）。情報は閲覧者の報告に基づき随時更新されます。
          </div>
        </footer>
      </body>
    </html>
  );
}
