# Tape: home screen trading desk

## Context

- 4 Android widgets work on real CoinGecko data, but coin taps open a website. No trading.
- Mock agreed in `design/widget-brainstorm.html`: see on widget → check → buy/sell → widget updates. Plus big wallets and price alerts.
- Goal: ship it as a real app and enter the Superteam Seeker track. **Closes 16 Dec 05:29 IST.**

## Status (14 Dec)

- Done + pushed: Phase 0 (except your phone + name check), Phase 1 (`f6b9c9c`), Phase 1b, Phase 2.
- Worker routes for Phases 2, 3, 5 written, deployed, live-tested.
- Phase 3 built. Real 0.001 SOL buy + 100% sell done on mainnet from the emulator. **Open: one swap with Phantom or Solflare on a phone.**
- Phase 4, my part done: README, version 1.0.0, git history scan clean, signed build rehearsed, APK has no keys. Release build tested on emulator.
- Phase 6 done on the emulator, before Phase 5. **Open: check it on a phone.**
- Phase 5 done on the emulator: widget + coin screen section. CALYPSO matched GeckoTerminal's trades, minus one bot. **Open: check it on a phone.**
- **Next, you: keystore + signed build (README, "Build a signed APK"), make repo public, release, video, submit.**

## Rules

- Keep code simple and changes small. Match the surrounding code and preserve unrelated work.
- No code comments, no doc comments. (New code. Existing comments stay unless their code goes.)
- No unit tests.
- Handover coding implementation to subagents.
- Only single line commit. (No body, no co-author trailer.)
- No tests in CI. (No CI exists; none added.)

## How we work

- Main session: briefs subagents, reviews diffs, runs checks, commits, pushes to `main`. Subagents write the code.
- Parallel subagents only when files don't overlap.
- Phase done = checks pass + its "Done when" works on emulator.
- Checks: `npx tsc --noEmit && npm run lint:check && npm run format:check`; in `proxy/`: `bun run typecheck`.

## Decisions

| Topic                  | Decision                                                                                        |
| ---------------------- | ----------------------------------------------------------------------------------------------- |
| Name                   | **Tape**. Package `com.jds23.tape`, links `tape://`. Package can't change after a store release |
| Delivery               | Commit straight to `main`                                                                       |
| Big buy                | ≥1% of coin's liquidity, min $500, last hour                                                    |
| Alerts                 | Last phase, only if time allows                                                                 |
| Template demo screens  | Removed                                                                                         |
| Swaps                  | Jupiter Swap v2, mainnet, through our Worker                                                    |
| Cloudflare             | I deploy existing Worker; you log in and set secrets                                            |
| Real swap test + video | Your Android phone                                                                              |

---

## Phase 0: Setup (done)

**You**

- [x] Cloudflare login, on the account holding the current Worker
- [x] `JUPITER_API_KEY` stored as a Worker secret. Later deploys keep it: plain `bun run deploy`
- [ ] Phone: USB debugging, Phantom or Solflare, ~0.05 SOL
- [ ] Check "Tape" isn't taken by a similar app on the Solana dApp Store or Google Play

**Me**

- [x] Commit the mock + `plan.md`
- [x] Confirm the Worker deploys and the app still loads data
- [x] Live-check 2 unknowns: CoinGecko token trades work on Solana; Jupiter quotes an ungraduated pump.fun coin

**Done when:** deploy works, both unknowns answered.

## Phase 1: Product shell (done)

- Rename first: name, slug, scheme, package in `app.json`; wallet identity in `app-providers.tsx`; logo user-agent in `coingecko-memes.ts`; "demo" in widget help text. Clean prebuild. Old demo app stays installed separately; remove it.
- Delete fortune + wallet-actions screens, routes and code only they use (`src/app/tools/*`, `src/features/tools/*`). Keep sign-in.
- Tabs: **Widgets** (from `meme-feature.tsx` + `portfolio-feature.tsx`), **Wallet**, **Settings**.
- Mainnet default with public RPC in `cluster-store.ts`. Saved empty URL = unset. Hide airdrop off devnet.
- Connect → sign-in (`use-wallet-sign-in.tsx`) → track that wallet if none tracked (`use-track-portfolio.ts`).
- One `APP_SCHEME` constant (`tape`) replaces both hardcoded `demo://tools/portfolio` links.

**Done when:** fresh install, Fake Wallet connects and signs with zero SOL; Portfolio widget fills in.

## Phase 1b: App look (done)

**Why:** Front Page + Launch Board widgets were drawn from the design, with their own fonts + colours. App screens use template parts: white cards, blue buttons, system font. Doing this first means coin + trade screens start in the right style.

- **Shared style:** one small file, `src/lib/look.ts`: font names + colour pairs from mock `INK`: paper, ink, lavender (wallet), launch yellow, news red, per-coin colours with yellow fallback.
- **Fonts:** Anybody for titles + big numbers, Figtree for the rest. Already packed for widgets; check app text can use the same files, else add them to the `expo-font` plugin.
- **Base theme:** `global.css` + `use-theme.ts`: paper background, ink buttons, no blue. Dark: ink background, paper text. Template green/red stay for up/down, checked for contrast.
- **Shared parts:** `button.tsx` (52dp, 17dp corners, solid ink), `card.tsx` (no border or shadow, rows split by thin lines), `text.tsx`, header title, tab bar.
- **Widgets tab:** each widget shown as its real preview picture, full width, one-line description, Add button. `meme-feature.tsx`, pictures in `assets/widget-preview/`.
- **Wallet tab:** lavender, big total, holdings as rows with logo, amount, value, 24h. Merge Portfolio's value, chart, PnL here so there is one wallet screen. Not connected → "Put your wallet here" + Connect.
- **Portfolio screen:** keeps only "track another wallet" + chart detail. `tape://portfolio` still works.
- **Settings:** inherits theme, no redesign.
- App icon + splash: replace template art with a simple Tape mark.
- Not touched: widgets (Phase 6), data fetching, connect flow.

**Done when:** Widgets + Wallet screens look like the mock side by side, light + dark, large font size; connect still works; no template blue left.

## Phase 2: Coin screen (done)

- Uses Phase 1b style. Screen takes the coin's colour, as in the mock.
- New `src/app/coin/[mint].tsx` + `src/features/coin/`. Outside the tab bar.
- Data: `tokens/multi`, `info`, `ohlcv`, all already allowed by the Worker. Chart pattern from `portfolio-value-chart.tsx`.
- Safety: mint/freeze authority, top-10 share, trust score. Missing = "Not checked", never "safe".
- `coingecko-memes.ts`: add `mint` to `TrendingRow`, `LaunchRow`. Bump cache keys in `meme-store.ts`.
- Movers have only a coin id: resolve mint when opened via `/coins/{id}` (Worker route live).
- Widget coin taps → `tape://coin/<mint>`. Holdings too; native SOL → wrapped SOL mint.
- CoinGecko / GeckoTerminal credit wherever data shows, including Portfolio widget + charts.

**Done when:** app killed, tap on each widget opens the right coin.

## Phase 3: Buy and sell (15 Dec, early)

- Worker (done, live): `GET /jup/order`, `POST /jup/execute`. Key in secret, never cached, params validated, body size capped, existing rate limit. CoinGecko routes stay GET-only.
- `src/features/trade/`: trade sheet, styled like the mock's white sheet, + `execute-swap.ts`. Signing pattern from `git show 4536bd9:src/features/wallet/util/execute-wallet-sign-transaction.tsx`, **without** its fully-signed check; Jupiter may add a signature later.
- Buy 0.05 / 0.1 / 0.5 SOL. Sell 25 / 50 / 100%, raw balance from RPC incl. Token-2022. SOL trades against USDC.
- Show min received, price impact, fee. Keep 0.01 SOL back. Re-quote if older than 15s.
- Execute never auto-retries. Unclear result → "Check your wallet activity", not "failed".
- Success → `renderCachedPortfolioWidgets` + `renderCachedMemeWidgets` after refresh.
- Front Page gets a "Trade SOL" tap area.

**Done when:** on your phone, you approve a ~0.01 SOL buy then sell 100%; Solscan shows both; widget updates. Reject, no SOL, no network all give clear messages.

## Phase 4: Safe submission (15 Dec, midday)

A complete entry before any extras.

- **You:** create release keystore, keep it + passwords out of git, run the signed build command I give you (signing passed as Gradle properties, since `android/` is generated). One APK: arm64 + x86_64.
- README: setup, "How CoinGecko API is used", "How Solana Mobile is used", 2–4 screenshots, APK link. Update `.env.example`.
- **You:** run a secret scan over git history, then make repo public if it isn't. Check APK contains no keys.
- GitHub release with APK. First video, ≤3 min. **You** submit.

**Done when:** APK from the README link installs clean; connect + sign work.

## Phase 5: Big wallets (done)

- Worker (done, live): `tokens/{mint}/trades`, wallet `pnl`. Max 300 trades per page, so limit to the last hour. Filter bots/exchanges: one wallet showed $3B profit.
- `src/features/whales/`: up to 10 coins from trending + launches; trades over threshold, last hour; buys and sells per coin; PnL for top buyer only.
- Widget: 3 coins as bubbles. Size = amount bought, height = how recent. Uses `createSnapshotTaskHandler`; register in `index.js` + `app.json`.
- Coin screen: bought, sold, top buyer's profit, "They can sell at any time".
- Nothing found → "No big buys this hour".

**Done when:** one coin's numbers match its trades on GeckoTerminal.

## Phase 6: Widget look (done)

**Why:** Front Page + Launch Board match the board. Solana Portfolio + Meme Stack were built before it: system fonts, grey rows, no logos. After this: 5 widgets, all from `design/widget-brainstorm.html`.

- **Logos:** `fetchLogo` takes mint + image URL. `setCachedLogos` replaces everything today, so one widget would wipe another's: store one logo set per widget, look up across all.
- **Shared parts:** move `Label` + `Logo` out of `launch-board-widget.tsx`. Launch Board look must not change.
- **Colours:** `coinColors` gives every unlisted coin yellow, so 4 trending tiles could match. Unlisted coins get a fixed palette colour picked by mint; coin screen uses the same one. New launches stay yellow.
- **Coin stack** replaces Solana Portfolio. Keep widget name `Portfolio` so placed widgets update. Purple, big total, "+x% today", "N coins", top 5 logos overlapping, largest in front (`OverlapWidget`). Tap coin → coin screen, elsewhere → portfolio. No wallet → dashed circles, "Put your wallet here". PnL + rows stay in the Wallet tab only. Config screen follows the new look.
- **Trending** (new): black header, 2×2 colour tiles with logo, 24h change, symbol. Top 4 from `fetchTrending`. Tap → coin.
- **Winners** (new): red podium with rays, top 3 gainers from `fetchMovers` + logo URL from its response. Block height = gain. Tap → coin by id. None → "No winners today".
- **All three:** refresh, updated time, CoinGecko credit, saved data offline. Trending + Winners use `createSnapshotTaskHandler`. Scale from 364-wide design units, like Launch Board.
- **Remove Meme Stack:** widget, task handler, page storage, New page fetch, every `renderCachedMemeWidgets` call. Update `index.js`, `app.json`, `meme-feature.tsx`. Biggest losers list goes too. Already placed Meme Stacks stop working.
- **Previews:** new pictures in `assets/widget-preview/` from emulator renders. Clean prebuild.
- Later, not now: graduation ring, mascot, posters, bubbles, dot matrix.

**Done when:** widgets match the mock on emulator and phone, at smallest and largest size; app killed, every coin tap opens the right coin in its tile's colour; refreshing one widget never removes another's logos; airplane mode keeps saved data; no wallet, empty wallet, 1 coin and missing logo look right.

## Phase 7: Price alerts (only if Phase 6 is done by 15 Dec 20:00 IST)

- **You:** free Firebase project for `com.jds23.tape`; `google-services.json` for the app; service account key as Worker secret.
- **First, 30 min:** test push reaches your phone with app killed. Fails → stop, leave alerts out.
- Worker: `POST` / `DELETE /alerts`, one SQLite Durable Object. Alarm every 30s, only while alerts exist. One price call covers all watched coins.
- Stores push token, coin, target. No wallet address. Max 10 alerts per phone. Marked fired before sending, so no duplicates.
- Always reschedule the alarm, even after an error, or checks stop.
- App: `expo-notifications`, six presets, alert widget, tap opens filled-in trade. "Sell half" button on notification only if it works remotely on Android; docs don't confirm it.

**Done when:** alert near current price arrives once, phone locked, app killed.

## Phase 8: Final release

- **Code freeze 16 Dec 00:00 IST.** Rebuild signed APK, update release, README, screenshots, video.
- Full run on phone from README link. **You** update submission by 02:00 IST.

## If late

Cut in this order: alerts → widget look (6) → big wallets. In 1b, cut icon + Portfolio merge first. Never cut Phases 1–4.

## Verify end to end

1. Install APK from README link, no dev server.
2. Connect + sign with Fake Wallet, zero SOL.
3. Add widgets; kill app; tap coin → right coin screen.
4. Phone: buy, approve, widget updates, sell all.
5. Airplane mode: widgets keep saved data, trade shows clear error.

## Known risks

- Jupiter quoted all 4 ungraduated coins tested; if one has no route → "Not tradable yet".
- Phase 1b adds ~3–4 hours before trading work. Time-box it; trading matters more to judges than polish.
- Free CoinGecko access ends 31 Dec. Winners 22 Dec, so judging is covered; after that the app needs a paid key.
- Seeker push untested; we have no Seeker. README says so if alerts ship.

## Unresolved questions

None block Phases 1b–6.

1. Firebase project, by 15 Dec evening, only if alerts go ahead.
