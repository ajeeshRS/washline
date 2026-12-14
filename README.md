# Washline

**Is that volume real?**

Washline shows which wallets drive Solana trading volume. Inspect individual swaps and see how much volume remains when you exclude wallets with unusual trading patterns.

1. Open a trending pool or paste a pool address, token mint, GeckoTerminal link or DexScreener link.
2. Compare the pool’s 24-hour statistics with the sample of up to 300 recent swaps. The chart shows the sample’s time window in UTC.
3. Exclude wallets by pattern. The chart, remaining USD volume, trade count and wallet count change together. The original Reality Score and wallet ledger stay fixed.
4. Expand **Inspect flagged swaps on Solscan** to verify a transaction. Open a wallet in the ledger to inspect its wider history.

## Reading the evidence

| Wallet flag | Rule applied within the sample |
| --- | --- |
| Round trips | Both buys and sells occurred and the absolute difference in USD totals is at most 35% of their sum. Trade order is irrelevant. |
| Repeated sizes | At least four trades, with at least half repeating a quote amount rounded to three significant digits. |
| Anomalies | CoinGecko marked at least one trade anomalous. |

A flag applies to the wallet’s entire sampled volume. Overlapping flags count once. Excluding a wallet is a sensitivity check. Market making and arbitrage can also trigger these rules, and several wallets can have one owner. No flag proves intent or establishes that the remaining volume is organic.

## How the score works

Each check reads the pool's 24h stats, up to 300 recent trades and the token's holders. Each signal scores 0–100 (higher means fewer warning signs):

| Signal | Measures | Lower risk | Higher risk |
| --- | --- | --- | --- |
| Trades per wallet | 24h trades per unique wallet | 2–3 | 25+ |
| Round-trip wallets | Share of sampled volume from wallets that buy and sell back a near-equal amount | under 10% | over 60% |
| Volume concentration | Top 5 wallets' share of sampled volume, plus top-10 holder supply | under 25% | over 80% |
| Holder growth vs volume | New holders per $10k traded (launches ≤ 3 days); volume per holder (older tokens) | 3+ per $10k | flat or falling |
| Average trade size | Repeated identical ticket sizes and sub-$2 dust trades | varied | same size, over and over |
| Liquidity turnover | 24h volume ÷ liquidity | under 3× | over 50× |

The [score](src/lib/score.ts) blends the weighted mean of available signals (65%) with the mean of the two weakest (35%). Scores below 40 indicate high risk, 40–64 elevated risk and 65–100 lower risk. These thresholds are heuristic. A score does not measure the percentage of wash trades.

A report needs at least 25 trades and $1,000 in 24h volume, 15 usable recent swaps and three scored signals. Otherwise the result is **Too early to call**. Sample depth describes activity levels, not statistical confidence.

The daily brief screens new and trending pools with at least $10,000 in 24h volume and 100 trades. It favors recent launches and analyzes a shortlist based on turnover and trades per wallet. Results describe only those ranked pools. Each pool’s sample spans its own time window.

Data comes from these CoinGecko on-chain endpoints: `pools/{address}`, `pools/{address}/trades`, `tokens/{address}/info`, `tokens/{address}/holders_chart` (Pro only), `tokens/{address}/pools`, `trending_pools` and `new_pools`.

## Run it

Use Node.js 24 and pnpm 10. Start from a clean checkout. Keep credentials in an ignored environment file.

```bash
pnpm install --frozen-lockfile
cp .env.example .env.local   # optional: add a COINGECKO_API_KEY
pnpm dev
```

Open [localhost:3000](http://localhost:3000). Without a key, requests use public GeckoTerminal. To use CoinGecko directly, set `COINGECKO_API_KEY` and `COINGECKO_API_PLAN` to match the key (`demo` or `pro`), then restart. Pro enables holder history when available and a shortlist of up to 14 pools instead of six. Set `NEXT_PUBLIC_SITE_URL` to the deployed origin for share links.

### API credit usage

Nothing polls CoinGecko. Every response is cached, and a cache entry is only refetched when someone requests it after it has gone stale, so an idle deployment makes no calls at all. The lifetimes are set in `next.config.ts`:

| Data | Refetched at most | Calls per refetch |
| --- | --- | --- |
| One pool's report (stats, trades, holders) | every 5 min, per pool, while it is being viewed | 3 (4 on Pro) |
| Home page sample pools | every 15 min | 1 |
| Daily brief | every hour | about 21 (about 59 on Pro) |

Worst case with visitors around the clock, the brief and sample pools cost about 18k calls a month (about 45k on Pro). Each distinct pool someone checks adds 3–4 calls.

```bash
pnpm test    # scoring unit tests (vitest)
pnpm lint
pnpm build
```

## Routes

| Route | What |
| --- | --- |
| `/` | Check form, live sample pools, brief preview, method |
| `/pool/[address]` | Full report. Token mints redirect to their deepest pool. |
| `/pool/[address]/opengraph-image` | Share card PNG |
| `/brief` | Daily volume risk brief |
| `/api/score/[address]` | Report as JSON |
| `/api/resolve?q=` | Pool, mint or URL to the pool address to analyse |

### JSON fields

`flaggedSampleShare` replaces `washShare` and `wash_percent`. It is a fraction from 0 to 1, or null without usable volume. Multiply it by `sample.volumeUsd` for the flagged dollars in the sample. Never project this fraction onto the pool’s 24h volume. The score is null with insufficient data. The original verdict codes `real`, `suspicious` and `wash` correspond to lower, elevated and high risk.

## Design

The UI uses warm neutrals, Inter headings, compact controls and original textured backgrounds for trending pool previews. See [the design guide](design/DESIGN.md) and [live theme tokens](src/app/globals.css).

Built with Next.js 16 (Cache Components), Tailwind CSS 4, shadcn/ui (Base UI), Motion, NumberFlow and Lucide icons.
