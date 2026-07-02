// スクレイパ用の礼儀正しいfetchヘルパー（UA明示・言語指定・軽い間隔・リトライ）

const UA =
  "izumivending-catalog-bot/0.1 (+campus vending map; contact: admin)";

export function sleep(ms: number): Promise<void> {
  return new Promise((r) => setTimeout(r, ms));
}

/** 日本語ページを取得する。失敗時は1回だけリトライ。 */
export async function fetchHtml(
  url: string,
  { lang = "ja" }: { lang?: string } = {},
): Promise<string> {
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const res = await fetch(url, {
        headers: {
          "User-Agent": UA,
          "Accept-Language": `${lang},en;q=0.6`,
          Accept: "text/html,application/xhtml+xml",
        },
      });
      if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
      return await res.text();
    } catch (err) {
      if (attempt === 1) throw err;
      await sleep(1000);
    }
  }
  throw new Error(`unreachable: ${url}`);
}
