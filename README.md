# Washline

**Is that volume real?** Washline helps Solana traders and analysts check whether a volume spike comes from many wallets or a few wallets trading repeatedly. Exclude wallets by pattern, see how much volume remains, and verify individual swaps on Solscan.

[Open Washline](https://washline-gecko.vercel.app/) · [Explore a pool report](https://washline-gecko.vercel.app/pool/HAUVBmNthCFmG9SRXMvZ1GAXNpU955hkPdSAsC2cx4C8) · [Read the daily brief](https://washline-gecko.vercel.app/brief)

Built December 12–14, 2026 for the [Long Tail hackathon · Analytics, Data & Media](https://superteam.fun/earn/listing/long-tail-analytics-data-and-media-with-coingecko-data/). The pool checker, scoring engine, interactive trade filters, daily brief and share cards were built during the hackathon.

## Try it in a minute

1. Choose a trending pool or paste a Solana pool address, token mint, GeckoTerminal link or DexScreener link.
2. Compare the pool’s **24-hour volume** with the **recent sample** of up to 300 swaps. The Reality Score summarizes six warning signs on a scale of 0–100. Higher scores mean fewer warning signs.
3. Select **Filter the trade sample**. Exclude round trips, repeated sizes or anomalous activity where available. Watch the chart, dollar volume, trade count and wallet count change together.
4. Expand **Inspect flagged swaps on Solscan** to open a transaction. Use **Restore all trades** to return to the full sample.

No wallet connection, signature or funds required.

## What one pool revealed

On December 15, 2026, JOB / SOL on PumpSwap showed about **$1 million in 24-hour volume**. The 300 swaps Washline sampled covered only 05:08–05:27 UTC. They totaled **$20,275** across 111 wallets.

![JOB / SOL report showing a Reality Score of 35 out of 100 alongside 24-hour pool statistics and sampled volume](docs/images/pool-report.png)

**45 wallets** bought and sold similar dollar amounts during that window. Excluding their trades left **$9,350 (46.1%)** across 140 swaps by 66 wallets. The chart keeps the same axes so you can see which trades disappeared.

![Trade sample after excluding round-trip wallets, with 46.1% of sampled volume remaining](docs/images/volume-filter.png)

The score of **35/100** is a risk indicator. The **46.1%** is the share of dollars left in this particular sample. Neither figure establishes how much of the day’s trading was wash trading. Arbitrage and market making can trigger the same patterns, and several wallets can share an owner.

The screenshots capture one point in time. Live results change as new trades arrive. On-chain data powered by [CoinGecko API](https://www.coingecko.com/en/api).

## Daily brief

The [daily brief](https://washline-gecko.vercel.app/brief) screens new and trending Solana pools with at least $10,000 in volume and 100 trades over 24 hours. It favors recent launches and shortlists pools by trading frequency and liquidity turnover. Pools with enough evidence appear in ascending Reality Score order.

Open **Inspect the trades** to investigate the lead finding or download the share card. The rankings describe the shortlist only. Each pool has its own sample window, and individual reports can refresh before the brief.

![Daily brief showing the lead finding, share card and summary of 14 ranked Solana pools](docs/images/daily-brief.png)

## How CoinGecko API is used

[CoinGecko’s on-chain API](https://www.coingecko.com/en/api) supplies the data for discovery, scoring and wallet analysis. The [server client](src/lib/gecko.ts) keeps keys out of the browser. The [data layer](src/lib/onchain.ts) reads these endpoints under `/networks/solana`.

| Endpoint | What Washline uses it for |
| --- | --- |
| `trending_pools`, `new_pools` | Find candidates for the homepage and daily brief. |
| `tokens/{mint}/pools` | Resolve a mint to the pool with the highest reported liquidity on the first results page. |
| `pools/{address}` | Compare volume, liquidity, trade counts and unique traders over 24 hours. |
| `pools/{address}/trades` | Group recent swaps by wallet, draw the trade chart and link transaction signatures to Solscan. |
| `tokens/{mint}/info`, `tokens/{mint}/holders_chart` | Measure holder concentration and, when available on the Pro configuration, holder growth. |

Reports revalidate after five minutes, discovery feeds after 15 minutes and the brief after an hour. Refreshes happen on request. Changing filters reuses the loaded trades and makes no additional API calls.

## How Solana is used

Washline reads Solana DEX activity through CoinGecko. It groups swaps by the transaction’s originating address, sums USD buys and sells, and compares quote-token amounts to spot repeated trades. The wallet ledger links to Solscan accounts, and the trade inspector links to the underlying transaction signatures. The app is read-only.

## Run locally

Use Node.js 24 and pnpm 10. The app can run without an API key using the public GeckoTerminal endpoint.

```bash
git clone https://github.com/ajeeshRS/washline.git
cd washline
pnpm install --frozen-lockfile
pnpm dev
```

Open [localhost:3000](http://localhost:3000) and choose a trending pool. If a public request hits a rate limit, retry after a minute or configure a CoinGecko key.

### Configure CoinGecko

Copy [`.env.example`](.env.example) to `.env.local`, set the following values and restart the server. Keep the key in the ignored local file.

| Variable | Value |
| --- | --- |
| `COINGECKO_API_KEY` | Server-side CoinGecko API key. Leave blank for GeckoTerminal. |
| `COINGECKO_API_PLAN` | `demo` for a Demo key or `pro` for a paid key. Pro requests holder history and checks up to 14 shortlisted pools instead of six. |
| `NEXT_PUBLIC_SITE_URL` | Local or deployed origin for absolute share links. |

```bash
pnpm test     # Scoring and filter tests
pnpm lint
pnpm build
pnpm start    # Serve the production build
```

## Method and limitations

### Wallet flags

| Pattern | Rule within the sample |
| --- | --- |
| Round trips | The wallet both buys and sells. Its USD buy and sell totals differ by at most 35% of their sum, regardless of trade order. |
| Repeated sizes | The wallet makes at least four trades and at least half repeat a quote amount rounded to three significant digits. |
| Anomalies | CoinGecko marks at least one of the wallet’s trades anomalous. |

Each selected flag excludes the wallet’s entire sampled volume. Overlapping flags count once. The original score and wallet ledger stay fixed so the baseline remains visible.

### Reality Score

The [scoring engine](src/lib/score.ts) combines six signals. Each available signal scores 0–100.

| Signal | Weight | Measurement |
| --- | ---: | --- |
| Trades per wallet | 20% | 24-hour trade count divided by unique traders |
| Round trips | 22% | Sampled volume share from wallets with similar buy and sell totals |
| Concentration | 14% | Top five wallets’ share of sampled volume and top ten holders’ share of token supply when available |
| Holder activity | 16% | New holders per $10,000 traded for launches up to three days old when history is available, otherwise volume per holder |
| Trade sizes | 12% | Frequency of repeated rounded quote amounts and trades below $2 |
| Liquidity turnover | 16% | 24-hour volume divided by pool liquidity |

The final score blends the weighted mean of available signals (65%) with the mean of the two weakest (35%). Scores below 40 indicate high risk, 40–64 elevated risk and 65–100 lower risk.

Washline returns **Too early to call** unless the pool has at least 25 trades and $1,000 of volume over 24 hours, 15 usable recent swaps and three scored signals. Sample depth describes activity levels. The thresholds are heuristic and cannot establish intent.

## API and routes

| Route | Result |
| --- | --- |
| `/pool/[address]` | Pool report with interactive filters and wallet ledger |
| `/brief` | Daily volume risk brief |
| `/pool/[address]/opengraph-image`, `/brief/opengraph-image` | Shareable PNGs |
| `/api/resolve?q=` | Resolve a pool address, token mint or supported URL |
| `/api/score/[address]` | Pool report as JSON, without the raw trade chart points |

In the [example JSON report](https://washline-gecko.vercel.app/api/score/HAUVBmNthCFmG9SRXMvZ1GAXNpU955hkPdSAsC2cx4C8), multiply `flaggedSampleShare` by `sample.volumeUsd` to get the flagged dollars in the sample. The share is a fraction from 0 to 1, or null without usable volume. The score is null with insufficient evidence. The verdict codes `real`, `suspicious` and `wash` correspond to lower, elevated and high risk.

Built with Next.js 16, TypeScript, Tailwind CSS 4, shadcn/ui, Motion and Vitest. See the [design guide](design/DESIGN.md) and [scoring tests](src/lib/score.test.ts).
