# Wash or Real?

Instant detector for whether a Solana pool's volume is real or mostly wash-traded, powered by CoinGecko on-chain data.

Paste a pool address, a token mint or a GeckoTerminal / DexScreener link and get:

- **Reality Score (0–100)** with a verdict: **Real** (65+), **Suspicious** (40–64) or **Likely Wash** (under 40)
- **Six signals** with the evidence behind each one
- **Trade tape**: the last 300 trades by time and size, with flagged wallets highlighted (fixed-size bots show up as flat bands)
- **Wallet ledger**: who produced the volume, and which wallets round-trip or repeat fixed sizes
- **Share card**: a 1200×630 PNG ("BEAT / SOL is 77% wash") for X, Telegram and Discord unfurls
- **Daily brief**: Solana's most washed trending and new pools, refreshed hourly

## How the score works

Each check reads the pool's 24h stats, its last 300 trades and the token's holders. Each signal scores 0–100 (higher means more organic):

| Signal | Measures | Real | Wash |
| --- | --- | --- | --- |
| Unique buyers vs sellers | 24h trades per unique wallet | 2–3 | 25+ |
| Round-trip wallets | Share of sampled volume from wallets that buy and sell back a near-equal amount | under 10% | over 60% |
| Volume concentration | Top 5 wallets' share of sampled volume, plus top-10 holder supply | under 25% | over 80% |
| Holder growth vs volume | New holders per $10k traded (launches ≤ 3 days); volume per holder (older tokens) | 3+ per $10k | flat or falling |
| Average trade size | Repeated identical ticket sizes and sub-$2 dust trades | varied | same size, over and over |
| Liquidity turnover | 24h volume ÷ liquidity | under 3× | over 50× |

The Reality Score is 65% the weighted mean of the available signals and 35% the mean of the two weakest, because wash trading only needs one decisive tell. The headline "N% wash" is `100 − Reality Score`. Pools with fewer than 25 trades or under $1k of volume get "Too early to call". The logic is pure and unit-tested in [`src/lib/score.ts`](src/lib/score.ts).

Data comes from these CoinGecko on-chain endpoints: `pools/{address}`, `pools/{address}/trades`, `tokens/{address}/info`, `tokens/{address}/holders_chart` (Pro only), `tokens/{address}/pools`, `trending_pools` and `new_pools`.

## Run it

```bash
pnpm install
cp .env.example .env.local   # optional: add a COINGECKO_API_KEY
pnpm dev
```

Without a key the app falls back to the public GeckoTerminal API (same data, about 30 requests a minute). A Demo key raises the limit. A Pro key also adds 24h holder growth and a deeper daily brief (14 pools instead of 6).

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
| `/brief` | Daily "Most Washed Pools" brief |
| `/api/score/[address]` | Report as JSON |
| `/api/resolve?q=` | Pool, mint or URL to the pool address to analyse |

## Design

The UI uses **Nightglass**, a site-agnostic design language measured from supaste.com's production CSS: a black canvas, frosted glass panels, a sky-blue glow, Inter Display headings with an Instrument Serif italic second line, 30px radii and blur-in motion. Tokens are in [`design/tokens.json`](design/tokens.json) and the rationale is in [`design/DESIGN.md`](design/DESIGN.md).

Built with Next.js 16 (Cache Components), Tailwind CSS 4, shadcn/ui (Base UI), Motion, NumberFlow and Lucide icons.
