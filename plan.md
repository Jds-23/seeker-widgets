# Tape: home screen trading desk

## Context

- 4 Android widgets work on real CoinGecko data, but coin taps open a website. No trading.
- Mock agreed in `design/widget-brainstorm.html`: see on widget → check → buy/sell → widget updates. Plus big wallets and price alerts.
- Goal: ship it as a real app and enter the Superteam Seeker track. **Closes 16 Dec 05:29 IST.**

## Status (16 Dec)

- **v1.0.6 released (16 Dec ~00:45)** ([release](https://github.com/Jds-23/seeker-widgets/releases/tag/v1.0.6), SHA-256 `3b6f1ba9…279f`, logged-out download checked, gettape.fun redeployed): Phase 18 "Tell the story", Wave 0 + Wave 1 on branch `phase-18-story`. Proxy (rate-limit namespace fix) and alerts Worker deployed and live-tested. Signed APK built (versionCode 7) and scanned: no secrets, only the proxy and alerts URLs. Clean-emulator run passed, except the trade done step and the 45-min dimming, which weren't tested.

## Status (15 Dec)

- **v1.0.5 released (15 Dec ~23:35):** Phase 13 done except the video ([release](https://github.com/Jds-23/seeker-widgets/releases/tag/v1.0.5)). https wallet identity + `gettape.fun` sign-in; Fake Wallet says "Verification successful" with the release key, through `gettape.fun/.well-known/assetlinks.json`. Fake Wallet hint, 7s widget pin wait, `SYSTEM_ALERT_WINDOW` blocked, Settings version fixed, CoinGecko API / GeckoTerminal credit, proxy param allowlist + global limit (deployed, live-tested), cacheable Big Wallets requests. README + site carry the hook, template proof, judge test, data retention. Clean-emulator judge test: install → quote in 1:39. Built, signed and published by Claude (signing settings in `~/.gradle/gradle.properties`).

## What's left (15 Dec, 23:45)

- **Video (to discuss):** not linked anywhere yet; the track requires one. Line 11 still says the Genesis Token gives a verified badge (template feature), connect + sign-in isn't shown, takes `c`/`d` have the old look, the phone frame is lost on black. Then **you** upload it, I link it (README + site deploy), and **you** resubmit.
- **You, before 05:29 IST:** resubmit on Superteam Earn (repo, `releases/latest/download/tape.apk`, video, gettape.fun). X post tagging @solanamobile, @coingecko_api, @superteam.
- **You, on your phone:** alert push with Tape swiped away + "Sell half" (Phase 7 / 12.1). Done 16 Dec: wallet reconnect on 1.0.5, follow from search with the launcher setup screen, "Tape" name check.
- **You, accounts:** limit the `google-services.json` key to Firebase in Google Cloud.
- **After the deadline:** wipe alerts Worker storage + proxy cache after 22 Dec (me, README promise). Blank-widgets-after-update bug (own branch + PR). Phases 14, 15, 17. Decide whether to commit `improvements.md`.

- **v1.0.4 released (15 Dec ~22:50):** new **Follow a wallet** widget (dark, eye + name at top), a followed wallet's page (`tape://follow/<address>`), a **Following** list on the Wallet tab, and setup for the widget (setup screen, or "Tap to pick a wallet"). Coin Stack's setup is your own wallet only; 1.0.3 followed Coin Stacks keep working. Emulator-tested, APK scanned, gettape.fun redeployed.
- **v1.0.3 released (15 Dec ~22:20):** Phase 16 `.skr` follow: search, share sheet, Portfolio tab and widget setup take `name.skr`. `toly.skr` and other famous names don't resolve on mainnet; test with `alice.skr` / `bob.skr`.

- **Seeker bonus (admin: SKR, Seeker Genesis Token, dApp Store ready):** submitted to the Solana dApp Store, in review. Our Seeker work is Phase 16 (follow `.skr` wallets in a widget) and Phase 17 (Seekers are buying: Big Wallets filtered to Genesis Token holders). The SGT perk and SKR in trades are skipped.

- **Late 15 Dec:** share sheet on `main` (`1b63dd0`). Phase 12 items 2–10 merged (PR #5), `tape-alerts` deployed, live push tested on emulator (app killed, 2 alerts → 2 notifications, tap opens coin, /watch sync works). **v1.0.2 released** with share sheet + new alerts. Rug alarm is a heads-up, not full-screen. Real swap with Phantom + Solflare done on your phone.

- Persona review done (`improvements.md`). Fixes grouped into Phase 13 (submission-proof, now), Phase 14 (Seeker-native) and Phase 15 (live data, safety, trades). New alert items are in Phase 12.
- **v1.0.1 released (15 Dec 19:45):** adds Settings → Copy debug info. Alerts on the user's phone: no notification yet; debugging paused, improvements planned as Phase 12.
- **Release v1.0.0 out (15 Dec 18:15):** PR #4 (alerts) merged, signed APK (your keystore) at `releases/latest/download/tape.apk`, no secrets in it. gettape.fun has the download button, GitHub link and Price Alert. Alert push tested on emulator with app killed. Video now has an alerts part (set alert → widget → notification, one voice line): `../tape-video/out/tape-demo-vo.mp4`, 2:02, no silence. Next: you watch it, upload it, then submit.
- Judge-style review against the track brief done. Took from it: fresher widgets (Phase 11, done). Skipped for now: Seeker Genesis Token perk (real use = one-per-device check on the server, per Solana Mobile docs).
- Phase 11 done, emulator-tested, pushed: widgets refresh when Tape opens, "Updated HH:MM" + circular refresh icon on every widget.
- Phase 8: widget tour re-filmed with the new look; silent video rendered (`../tape-video/out/tape-demo.mp4`, 2:09).
- Phase 7 (alerts) still waiting in PR #4: phone check, then your merge.
- Phase 8 voice redone 15 Dec after your review: plain delivery (Inworld STABLE, no tags or dramatic pauses), 14 lines incl. new Approve + Sell lines, every screen text now matches the voice (Seeker title/question/end card, Seeker scene with .skr + verified badge, `gettape.fun` end card). Video 1:53 (`../tape-video/out/tape-demo-vo.mp4`), demo footage re-speeded so lines land on their widget.
- Music in (15 Dec): `calm.mp3` extended to `calm-long.wav` with a crossfade, mixed at `--music-db -15`, ducked under the voice. No silence over 1s. You approved it 15 Dec. Left: the old-look gallery (take `d`) + Question scene widget picture.

## Status (14 Dec)

- Done + pushed: Phase 0 (except your phone + name check), Phase 1 (`f6b9c9c`), Phase 1b, Phase 2.
- Worker routes for Phases 2, 3, 5 written, deployed, live-tested.
- Phase 3 built. Real 0.001 SOL buy + 100% sell done on mainnet from the emulator. **Open: one swap with Phantom or Solflare on a phone.**
- Phase 4, my part done: README (header image, same structure as Tell's), version 1.0.0, git history scan clean, signed build rehearsed, APK has no keys. Release build tested on emulator.
- Phase 6 done on the emulator, before Phase 5. **Open: check it on a phone.**
- Phase 5 done on the emulator: widget + coin screen section. CALYPSO matched GeckoTerminal's trades, minus one bot. **Open: check it on a phone.**
- Phase 6b done on the emulator. **Open: connect Phantom or Solflare on a phone and see real coins.**
- Phase 6c done on the emulator, Worker deployed. **Open on a phone: buy your own amount, then check “You’re up” on that coin.**
- Phase 8 (video) started: real buy + sell filmed on the emulator, silent draft rendered, script updated for Seeker. **Open: you approve the script, then voice.**
- Phase 9 (landing page) live at gettape.fun, code in `site/`. **Open: swap “APK coming soon” for the real download after the release, show the GitHub link, add the video, check on a phone.**
- Phase 7 (price alerts) built and tested on the emulator, waits in a PR. **Open: check it on a phone, then you merge or not.**
- **Next, you: approve the video script; keystore + signed build (README, "Build a signed APK"); make repo public; release; submit.**

## Rules

- Keep code simple and changes small. Match the surrounding code and preserve unrelated work.
- No code comments, no doc comments. (New code. Existing comments stay unless their code goes.)
- No unit tests.
- Handover coding implementation to subagents.
- Only single line commit. (No body, no co-author trailer.)
- No tests in CI. (No CI exists; none added.)
- Price alerts never go straight to `main`: push branch `alerts`, open a PR, only you merge it.

## How we work

- Main session: briefs subagents, reviews diffs, runs checks, commits, pushes to `main`. Subagents write the code.
- Parallel subagents only when files don't overlap.
- Phase done = checks pass + its "Done when" works on emulator.
- Checks: `npx tsc --noEmit && npm run lint:check && npm run format:check`; in `proxy/`: `bun run typecheck`.

## Decisions

| Topic                 | Decision                                                                                        |
| --------------------- | ----------------------------------------------------------------------------------------------- |
| Name                  | **Tape**. Package `com.jds23.tape`, links `tape://`. Package can't change after a store release |
| Delivery              | Commit straight to `main`. Price alerts: PR only                                                |
| Made for              | Seeker. Say "made for Seeker", never "tested on Seeker" until we have tried one                 |
| Landing page          | `gettape.fun`                                                                                   |
| Big buy               | ≥1% of coin's liquidity, min $500, last hour                                                    |
| Alerts                | Built on branch `alerts`, PR only                                                               |
| Onboarding            | Wallet first, always skippable. Add SOL is optional                                             |
| Auto-sell             | Not before the contest: coins would move to a vault held by another company                     |
| Template demo screens | Removed                                                                                         |
| Swaps                 | Jupiter Swap v2, mainnet, through our Worker                                                    |
| Cloudflare            | I deploy existing Worker; you log in and set secrets                                            |
| Real swap test        | Your Android phone                                                                              |
| Video                 | Filmed on the emulator, voice by Inworld ("Jason")                                              |

---

## Phase 0: Setup (done)

**You**

- [x] Cloudflare login, on the account holding the current Worker
- [x] `JUPITER_API_KEY` stored as a Worker secret. Later deploys keep it: plain `bun run deploy`
- [ ] Phone: USB debugging, Phantom or Solflare, ~0.05 SOL
- [x] Check "Tape" isn't taken by a similar app on the Solana dApp Store or Google Play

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
- GitHub release with APK. Video from Phase 8. **You** submit.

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

## Phase 6b: Onboarding (done)

**Why:** first launch drops people on a long list of widgets. Nothing says what Tape is or why to connect.

Screens + copy: "The first minute" in `design/widget-brainstorm.html`.

- **Main path:** Welcome → Put your wallet here → wallet app → your coins → Android's add prompt → "It's on your home screen" → home screen.
- **Not now** → "Start with a widget": Trending first, 4 others by swipe. No wallet needed.
- **Empty wallet** → "No coins yet": Pick a widget, **Add SOL (optional)**, or Skip. No fake numbers.
- **Other cases:** rejected, no wallet app, slow or offline, add prompt cancelled, launcher can't add widgets. Each has one clear line + a way forward.
- New `src/app/welcome.tsx` + `src/features/onboarding/`. "Seen" flag in MMKV. Check sits in `src/app/(tabs)/(widgets)/index.tsx`, not the root layout, so `tape://coin/<mint>` links skip the intro.
- Reuse `WalletUiConnectButton` (needs an "on connected" callback), `WalletUiTheme`, `pinPortfolioWidget`, `pinWidget`, `assets/widget-preview/`.
- `pinWidget` returning true only means the prompt opened. Compare `getWidgetInfo` before and after, when the app is active again.
- Load coins only once the app is in front again after signing; Android blocks its network before that.

**Done when:** fresh install on emulator: main path, Not now, empty wallet, reject, cancel and offline all work; second launch shows no intro; cold start from a widget tap opens the coin. On a phone: Phantom or Solflare shows real coins.

## Phase 6c: Daily trader (done)

**Why:** Tape shows what's moving, but a trader still leaves to open a coin a friend sent, see its market cap, or check "am I up?".

Screens + copy: "No reason to open another app" + the story "A friend sent me a coin", same file. Build in this order; each part ships alone.

1. **Coin screen:** market cap (`market_cap_usd`, else `fdv_usd`), holders, X / Telegram / website marked "Not checked". All in responses we already fetch. Open only `https` links. New 1H chart, coin screen only.
2. **Own amount:** "Other" in the trade sheet. Buy in SOL (USDC for SOL itself), sell in %. Parse text straight to raw units. Existing balance, 0.01 SOL reserve and price impact checks stay.
3. **Paste or search:** top of the Widgets tab, `src/features/search/`. Address → coin screen. Name, pump.fun or DexScreener link → find the coin. Solana only. Results show market cap, liquidity, short address, so copies stand out.
4. **Add SOL (optional):** copies your address. Only on the empty wallet screen + when SOL is short. Never a required step.
5. **Am I up?:** profit + average buy price on the coin, profit per coin in the wallet. `pnl` already returns it per coin; ask for 100 rows, not 1. No buy price, or bought less than 95% of what is held → show today's move, not $0.

- **Worker:** allow `/onchain/search/pools`, and `minute` in the `ohlcv` route with 60s cache. Deploy.

**Done when:** on emulator, a real address, pump.fun link, DexScreener link and junk text all behave; market cap matches GeckoTerminal; 1H chart works on a coin under 1 hour old; amounts 0, too much and 9 decimals are handled; profit checked on a public test wallet.

## Phase 7: Price alerts (merged, in release; phone push not working yet)

**Why:** nothing called you back when a coin hit your price. Board: story "Tell me when it hits my price".

- Own Worker `alerts/` (`tape-alerts`), so the live one isn't touched. Checks every 30s while alerts exist, sends one Firebase push, then deletes the alert. Stores no wallet address. 10 alerts per phone, 100 coins overall, 30 days.
- `src/features/alerts/`: button on the coin screen, six presets, notification with "Sell half" or "Buy", `PriceAlert` widget.
- No `EXPO_PUBLIC_ALERTS_URL` → alerts are hidden.
- [x] Emulator, release build, app closed: real alert arrives, widget turns red, tap opens the coin, button opens the filled-in trade
- [x] Change, remove, no internet, notifications refused, 11th alert
- [ ] **You:** phone locked and Tape closed, one alert arrives; "Sell half" opens Phantom or Solflare
- [ ] **You:** limit the key in `google-services.json` to Firebase, in Google Cloud
- [x] PR #4 merged 15 Dec (`42e7f87`); Price Alert added to the app-open refresh; in v1.0.0 + v1.0.1
- [x] v1.0.1: Settings → **Copy debug info** (device, notification permission, last 20 errors incl. the real push-token error). `src/lib/debug-log.ts`

**Phone test, 15 Dec (normal Android with Play): not working.**

- First try: "Could not turn on notifications on this phone" (push token failed). Real cause unknown; 1.0.1 now saves it.
- Then: alerts saved on 3 coins (−10%), no notification arrived. Worker alarms ran OK, no FCM errors in `wrangler tail tape-alerts` during the ~10 min watched. Not known: did the prices cross; did FCM deliver.
- Suspects: pushes are data-only, so the app must wake to show them; some phones block that once the app is swiped away. A `notification` payload would be shown by Android itself.

## Phase 12: Better alerts (items 2–10 done in v1.0.2; item 1 = test on your phone)

**Why:** phone test above + user feedback.

1. **Make pushes arrive on a real phone.** Get the debug info from the phone first. Then likely: send FCM `notification` + `android.notification.channel_id` (shown by Android even with the app asleep), keep `data` for the tap. Test with the app swiped away on the phone.
2. **My alerts list.** No place shows the alerts you set (the widget shows one + "+N more"). Add a list (Wallet tab or its own screen): coin, target, how far to go, remove.
3. **More than one alert per coin**, e.g. +10% and −10% together. Today: one per coin (Worker + `alert-store` keyed by mint).
4. **Own price**, not only the six presets.
5. Re-test on the phone: set, swipe Tape away, lock → push arrives; tap opens the coin.
6. **Alert push expiry 24h → 15 min** (`alerts/src/push.ts:19`), so a late phone doesn't get an old alert.
7. **Check foreground alerts don't show twice** (banner handler + received listener, `push.ts:21-43`).
8. **"A big wallet bought a coin you hold" push.** Alerts Worker checks held mints with the Big Wallets logic (`fetchLastHourTrades`, `summarize`) and sends through the same FCM path.
9. **Rug alarm:** auto-watch held coins; −30% in 5 min → full-screen alert with one-tap "Sell all" into the wallet.
10. Push text says "Price via GeckoTerminal".

## Phase 13: Submission-proof (done in v1.0.5, except the video)

**Why:** 7-persona review (`improvements.md`). These can disqualify the entry or cost the most points: the judges' connect + sign test, the template rule, a pitch with no hook, and CoinGecko's rules.

**Pass the judges' test**

- [x] Wallet identity `{ uri: 'https://gettape.fun', icon: 'img/favicon.png' }`; sign-in domain `gettape.fun`, uri `https://gettape.fun` (`22e0359`)
- [x] `site/public/.well-known/assetlinks.json` with the release cert (`DF:08:…:10:93`), live; Fake Wallet shows "Verification successful"
- [x] No-wallet errors mention Fake Wallet; widget pin waits 7 s before "Not added" (`ca7c87a`)
- [x] `SYSTEM_ALERT_WINDOW` blocked via `android.blockedPermissions`; Settings reads `Constants.expoConfig.version`; 1.0.5 / versionCode 6 (`9619e89`)

**One hook: README, site and video**

- [x] Hook in README opening + site hero; template line + link to `3d442a2`; "Judges: 90-second test" (official Fake Wallet APK, v2.2.1); Solution with the loop first; "Why Tape is different"; Roadmap (`2df6583`)
- [x] "Not tested on a Seeker" only in README Limitations
- [ ] Video link at the top of the README + in the site hero (waits on the video)
- [ ] Video re-cut (to discuss): connect + sign-in, drop the template Genesis Token badge line, roadmap

**CoinGecko rules and cost**

- [x] Widgets "· GeckoTerminal" (onchain) or "· CoinGecko API" (Winners, Front Page "Powered by CoinGecko API"); app screens "Powered by CoinGecko API · GeckoTerminal" (`3e395fb`)
- [x] README "Data retention": server caches and alert records deleted after 22 Dec, by hand. No auto-wipe in the app
- [x] Proxy: per-route query param allowlist (unknown or repeated → 400), forwarded query sorted, global 400/min limit on CoinGecko routes only. Deployed, 13 routes live-tested (`025ed0e`)
- [x] Big Wallets requests use steps 500 / 1k / 2.5k / 5k, exact threshold filtered on the client; `resolveMint` turns the `/coins/{id}` extras off (`09de6ee`). On very busy coins, 3 pages may now cover less than an hour

**Done when:** [x] clean emulator, new install + Fake Wallet → connect, sign in, add a widget, open a coin, quote in 1:39. [x] Signed APK on the release, logged-out download checked. [ ] Video carries the hook.

## Phase 14: Seeker-native

**Why:** Seeker bonus scored 2/10. The SGT badge and `.skr` name came with the template. Rivals use the share sheet, SGT and SKR.

- [x] Done 15 Dec (`1b63dd0`), emulator-tested. **Share sheet "Open in Tape":** an `ACTION_SEND text/plain` intent filter (config plugin). Shared text → `parse-query.ts` → `searchCoins` / `findMintByPool` (`coingecko-search.ts`) → `tape://coin/<mint>`.
- [x] `.skr` names in search and portfolio: done in Phase 16 (v1.0.3).
- Skipped (after the deadline): verify the sign-in signature in the Worker. SGT perks are tied to the SGT mint (one device, one claim): more alerts, faster refresh, an "SGT #1234" tag.
- Skipped (after the deadline): SKR balance and price on Coin Stack.
- Sign-and-send fallback when a wallet can't sign only (`getCapabilities`, `execute-swap.ts`).

**Done when:** sharing a DexScreener link from Chrome opens the right coin. An SGT wallet gets the perk, and a second wallet with the same SGT doesn't.

## Phase 15: Live data, sharper safety, faster trades

**Why:** the meme trader would delete Tape within a week, because the data is stale, the safety check misses rug signs and a trade takes 5 taps.

**Live and honest data**

- Widgets show "12m ago" / "Yesterday 14:32" and dim with "Stale · tap ↻" after 45 min (`format-portfolio.ts:25`, `widget-parts.tsx:18`).
- Fresher widgets: Worker refresh pushes every 15 min, or `expo-background-task` calling `refreshPlaced*`.
- Live coin screen: refetch every 5–10 s while open, 1m/5m candles, last 20 trades (`use-coin.ts:21`, lower the proxy `/trades` cache).
- Launch Board shows market cap, 5m volume and holders. The Widgets tab gets tappable live lists (`meme-feature.tsx`).
- Widget reliability: a 12 s headless deadline with abort; Portfolio resize checks freshness first (`widget-task-handler.tsx:63,91`); minimum font size and resize bounds.

**Sharper safety**

- Dev-sold %, first-block buyers and liquidity status; top-holders trend from CoinGecko top holders and holders chart. Show a red banner instead of a table.
- "How we know this" sheet: each signal and the endpoint it came from.

**Faster trades**

- Custom buy presets, "Sell initials", buy and sell from a notification or widget row, and a "MEV-protected via Jupiter" line (`trade-plan.ts:16-30`).
- Jupiter referral fee of about 0.5%, shown as "Tape fee" (`proxy/src/index.ts:94-118`).
- RPC reads go through the Worker with a paid key (`cluster-store.ts:38`, `mainnet-rpc.ts:6`).
- Split APKs: arm64 and x86_64.

**Done when:** an open coin screen ticks every 5–10 s. Widgets older than 45 min look stale. A pump.fun coin whose dev sold shows a red banner. A buy from a notification goes straight to the wallet.

## Phase 16: Follow wallets (.skr) (done: v1.0.3, UX reworked in v1.0.4)

- [x] Resolver, search, share sheet, Portfolio tab, per-widget wallet, follow-to-pin (v1.0.3, `97af4ee`, `3b85a31`)
- [x] Own **Follow a wallet** widget with its own look, wallet page, Following list (v1.0.4, `9532fda`)
- [x] README + site copy (template SGT badge and name chip labelled as template; dApp Store "in review")
- [ ] Video still says "your Genesis Token gets you a verified badge": needs re-voice, re-render, re-upload
- [x] On a phone: follow from search when the launcher shows the setup screen

**Why:** this is a real Seeker feature, not a template badge. Follow anyone's wallet by its `.skr` name, right on your home screen. It is the same Portfolio widget, with no new widget type.

- **Resolver:** `src/features/wallet/data-access/resolve-wallet-input.ts`. A plain address passes through. A `name.skr` goes through `resolveSkrDomain(mainnetRpc, normalizeSkrName())` (`@solana-mobile/skr-domain`, already installed) and becomes its `owner`. If nobody owns the name: "No wallet owns <name>".
- **Search:** add a `{ kind: 'skr' }` target in `parse-query.ts` and `useSkrSearch` (1 h staleTime). Results show one row with "Track portfolio" and "Follow in a widget". The share sheet gets this for free.
- **Portfolio tab + widget config:** both accept an address or `name.skr`. The header shows the primary `.skr` name (`useGetPrimarySkrDomain`).
- **One wallet per Portfolio widget:** today one global `ADDRESS_KEY` (`portfolio-store.ts`) drives every widget. Add `widget:<id>:address` and `widget:<id>:snapshot`. Widgets placed before the update fall back to the global wallet. `widget-task-handler.tsx` refreshes each widgetId and deletes its keys on `WIDGET_DELETED`. The own-wallet checks in `use-trade.ts:77` and `trade-sheet.tsx:179` stay as they are.
- **Config screen:** "My wallet" (today's flow) or "Follow a wallet" (an address or `name.skr`). A followed widget's header reads "Following toly.skr".
- **Follow from search:** save a `pending-follow` address, then `requestPinWidget`. On `WIDGET_ADDED`, bind it to the new widgetId. This works even when the launcher skips the config screen (the Pixel launcher did with Coin Stack). If the pin fails, the toast says: "Long-press home → Widgets → Tape Portfolio → Follow a wallet".
- **Copy:** README, site and video present `.skr` follow as Tape's own. The template SGT badge and name chip are labelled as template. The video drops "your Genesis Token gets you a verified badge". README: "Submitted to the Solana dApp Store (in review)".

**Done when:** search `name.skr` → Follow in a widget → the new widget shows "Following name.skr" with that wallet's coins, next to your own Portfolio widget. After `am kill` and a refresh, both keep their wallets. A made-up name shows the not-found text. Widgets placed before the update are unchanged. Signed APK rebuilt, scanned for `.env` values, re-uploaded.

## Phase 17: Seekers are buying (SGT)

**Why:** a real use of the Seeker Genesis Token, not a badge. Big Wallets (Phase 5) already reads every buyer's address (`tx_from_address`). Check those buyers for a Genesis Token and show what Seeker owners are buying: "3 Seeker owners bought BONK in the last hour". Nobody else has this data.

- **Runs in the proxy Worker** (`proxy/src/index.ts`), not on the phone. The answer is the same for everyone, so one shared run every 5 min saves CoinGecko quota and RPC calls, and keeps widgets light.
- **Route `/seekers-buying`** (cached 5 min):
  1. Coins: the same watched list as `fetchWatchedCoins` (`coingecko-memes.ts`).
  2. One page of last-hour trades per coin, with a lower floor (≥ $50, not Big Wallets' $500+), because Seeker owners trade small. Same call as `fetchLastHourTrades` (`coingecko-whales.ts`).
  3. Each unique buyer goes through `hasSeekerGenesisToken(rpc, wallet)` (`@solana-mobile/skr-genesis-token`), on a paid mainnet RPC key kept as a Worker secret. Answers are cached in KV: yes for 7 days, no for 1 day. At most ~100 new checks per run; the rest wait for the next run.
  4. Returns `{ mint, symbol, seekerBuyers, seekerBoughtUsd, lastBuyAt }[]`, sorted by buyers. Counts only, never wallet addresses.
- **App:** a "Seekers are buying" section on the Big Wallets screen (`whale-ui-big-trades.tsx`), a "2 Seekers" chip on the Big Wallets widget (`big-wallets-widget.tsx`), and "Seeker owners bought $X in the last hour" on the coin screen (`coin-ui-details.tsx`).
- **Empty state:** "No Seeker owners bought these coins in the last hour."
- **Copy:** README, site and video present this as Tape's Genesis Token feature. The template badge stays labelled as template.

**Done when:** `/seekers-buying` returns counts for the watched coins. A known Genesis Token wallet's buy shows up within 5 min. A repeat request within 5 min makes no new CoinGecko or RPC calls. Worker logs show at most 100 Genesis Token checks per run. The Big Wallets section, the widget chip and the coin screen all show the same numbers.

## Phase 18: Tell the story (v1.0.6; Wave 0 + 1 done, Wave 2 waiting on names)

**Why:** the three-reviewer review (`story.md`) found the app didn't tell its story: the welcome screen said "trading desk", onboarding never offered Big Wallets, the alarm was off by default, the held-coin watch expired after 7 days, and the copy overclaimed. One-liner (decided 16 Dec): "See what big wallets just bought, right on your Seeker home screen. Check the coin. Buy it with your own wallet."

- **Wave 0:** proxy `GLOBAL_RATE_LIMITER` moved to its own namespace `7305126` (it shared `7305125` with the alerts Worker). Deployed; routes live-tested (markets, pools, chart, news → 200; unknown route → 404; a bad `/jup/order` → 400). No burst test for 429.
- **Wave 1** (7 agents, one owner per file):
  - **Copy:** README and site lead with the one-liner. "trading desk" is gone. The story.md section 2 fixes are applied: "can still mint or freeze", "likely bots left out", "three taps, then approve in your wallet", "Dump alarm". Widgets lead with 3.
  - **Onboarding:** new welcome title, Big Wallets first (Launch Board out), and a dump alarm step after connect (`turnWatchOn`, which asks for notifications). The no-coins screen's "Watch what big wallets buy" adds Big Wallets.
  - **Alerts Worker:** `/watch` checks the push token with a Firebase dry run (400 if bad) and returns 409 when full; 30 coins per token. Price alerts are fetched in chunks of 30. A dump needs 2 samples in a row. The `android.notification` block is written but off (`SYSTEM_NOTIFICATION` in `push.ts`), because the data-only push works with the app killed and keeps the action buttons.
  - **Watch sync:** `syncWatchFromCache()` runs on background Coin Stack refresh and on app open. The same coin list is re-sent at most every 6 h, so the 7-day expiry never hits. Failures back off 15 min. An empty cache never clears the watch. The foreground re-schedule is gone.
  - **Coin and trade:** a check result under the price ("Checks passed · not a guarantee" / "N warnings" / "Couldn't check"; warns above 50% for the top 10 and below 75 for the trust score). The `?from=whale` banner shows when a coin is opened from Big Wallets. After a buy: "Watch this coin for me" (alarm + a +50% alert) and "Back to home screen".
  - **Freshness:** widget times read "12m ago", "Today 14:32" or "Yesterday 14:32". After 45 min they dim to "As of …".
  - **Settings:** dump alarm on top, Cluster under Advanced, v1.0.6 / versionCode 7.

**Done when:** [x] checks green (tsc, lint, format, proxy + alerts typecheck). [x] Proxy + alerts deployed and live-tested. [x] Clean emulator: new welcome title, alarm step asks for notifications, Big Wallets first in the picker, `?from=whale` banner, Settings order. [x] Push arrives with Tape killed (`am kill`), with its Buy button, and the tap opens the coin. [ ] Trade done step "Watch this coin" (needs a real buy). [ ] 45-min dimming. [x] Signed v1.0.6 released, download checked, site deployed. [ ] **You:** phone test, swipe away + lock → push → "Sell half" opens wallet.

**Wave 2 (needs your names):** rename widgets (story.md section 6), merge Trending + Winners into Movers, regenerate the previews and the two images that still say "A trading desk" (`site/public/img/og.png`, `docs/assets/readme-header.png`), Price Alert picker + arrow, Trending direction colour (story.md #13–16).

**Follow-ups found in review:**

- **Dimming:** Follow, Coin Stack and Front Page don't dim yet (wrap their colours in `widgetStatusColor`).
- **Big Wallets times:** still use `formatTime`, and the label still says "Last hour".
- **App screens:** the app screens still say "Updated".
- **Watch-this-coin seam:** a background refresh right after a buy can briefly drop the new coin from the watch.
- **Alert price:** the trade sheet has no price of its own, so it reads the cached `useCoin`.

## Phase 8: Demo video (started)

Lives in `../tape-video/`, outside this repo: the clips are large and this repo goes public. Style reference: the Tell demo video. ~2:10, 1080p, hard limit 3:00.

- [x] Deck in Tape's look, with cut, render and voice tools. Steps in its `README.md`
- [x] Footage: widgets, coin + safety check, paste a link, real buy and sell of Pnut on mainnet
- [x] Silent draft: `out/tape-demo-draft.mp4`
- [x] 15 Dec: widget tour (take `a`) re-filmed with the new "Updated" label and refresh icon, plus a refresh tap ("Always fresh" caption). Silent render: `out/tape-demo.mp4` (2:09). Old files in `backup-2026-12-15/`. Still old look: widget gallery (take `d`, from `assets/widget-preview/`) and Coin Stack before the sell (take `c`)
- [x] Script for Seeker: `vo/tape-demo/script.md`. Lines below
- [x] Script approved unchanged (15 Dec). Line 4 kept: "biggest winners" is said ~4s before Winners shows
- [x] All 12 lines recorded, 1,551 Inworld characters, plugin at `/Users/devaf/woerk/inworld-ai-voice-skill` (voice Jason)
- [x] `bun mux.ts` → `out/tape-demo-vo.mp4` (1:53) + `.srt`. Redone plain after review; deck scene lengths fit to the voice
- [x] Music: `bun mux.ts --music assets/music/calm-long.wav --music-db -15`
- [ ] Old look still in the video: widget gallery (take `d`) shows `assets/widget-preview/` pictures with the up arrow; Coin Stack before the sell (take `c`). Fix the gallery by new preview pictures, then re-film `d`. Same pictures are on gettape.fun + README
- [x] Pictures: title "A trading desk on your Seeker home screen."; Seeker section with `.skr` name chip and "Seeker verified" chip; end card `gettape.fun`. No Solana Mobile photos or logo until we find their usage rules
- [ ] Fix: phone frame disappears on the black safety-check background; Coin Stack caption fixed ("on your home screen")
- [ ] Match cuts to the voice, add captions, full check
- [x] 16 Dec ~01:00: re-cut for the Phase 18 story (`out/tape-demo-vo.mp4`, 2:23). Opens on a real price push. New title and end lines. New v1.0.6 footage: welcome, connect + Sign in with Solana, dump alarm step, Big Wallets → coin with the banner and check result → safety check (takes `g`, `h`). The Seeker scene shows `.skr` follow instead of the badge. "Trading desk" is gone. All 18 lines re-voiced (Jason). Old cut in `backup-2026-12-16/`
- [x] v3 (16 Dec): real heads-up push in a phone frame, wider problem line, coin page, track a wallet by address or `.skr`, shorter buy/sell. 2:41. Uploaded: https://youtu.be/l9cq6zT87Eg, linked in README + site hero

| #   | On screen          | Voice                                                                                                                                                                                                                                                |
| --- | ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Title              | This is Tape. A trading desk... right on your Seeker home screen.                                                                                                                                                                                    |
| 2   | Four apps pile up  | A coin moves. You open a chart app. Then a scanner. Then your wallet. Then a swap. By then... it's moved again.                                                                                                                                      |
| 3   | One widget         | What if your Seeker's home screen... just showed you?                                                                                                                                                                                                |
| 4   | Four widgets       | Pick your widgets. Brand new launches. Solana news, and what SOL did after it. The hottest memes. And today's biggest winners.                                                                                                                       |
| 5   | Big Wallets        | Big Wallets shows where the big money went in the last hour. Bigger bubble? Bigger buy.                                                                                                                                                              |
| 6   | Coin, safety check | Tap a coin. Price, market cap, and the big question: can anyone still mint more, or freeze it? If Tape can't tell, it says so.                                                                                                                       |
| 7   | Paste a link       | A friend sends you a link? Paste it. Same checks.                                                                                                                                                                                                    |
| 8   | Buy                | Want in? Pick your own amount. See the least you'll get, before you sign. Then approve it in your wallet.                                                                                                                                            |
| 9   | Coin Stack, sell   | And there it is, on your home screen. Want out? Tap it... and sell it all.                                                                                                                                                                           |
| 10  | CoinGecko          | All the market data comes from CoinGecko's API. What's trending, and what just launched? Pools. Can they mint more? Token info. Who's buying big? Trades. Your profit? Wallet P and L.                                                               |
| 11  | Seeker             | And it's made for Seeker, the Solana phone. Your .skr name shows up in the app, and your Genesis Token gets you a verified badge. Mobile Wallet Adapter connects your wallet. Jupiter builds the swap. You sign it... and Tape never sees your keys. |
| 12  | End card           | Get it at gettape.fun. Tape. Your trading desk... on your Seeker.                                                                                                                                                                                    |

**Done when:** under 3:00, every line matches its picture, no private data or slurs on screen, and you approve it.

## Phase 9: Landing page (gettape.fun)

**Why:** the video ends with "Get it at gettape.fun", so the page must be live, with a working download, before the video is shared.

- One static page in `site/`, no framework. Tape's look: same fonts + colours as `src/lib/look.ts`. Works on phones first.
- **Top:** "A trading desk on your Seeker home screen.", Download APK button, demo video.
- **Then:** the six widgets from `assets/widget-preview/`; check → buy → sell in three steps; Seeker section (`.skr` name, Seeker verified badge, Mobile Wallet Adapter, your wallet signs); CoinGecko credit + Jupiter; how to install an APK; GitHub link.
- Say plainly: real SOL, new coins are very risky, not financial advice, not yet tested on a Seeker.
- Download button → `releases/latest/download/tape.apk`. It works only once the repo is public and the release exists.
- Link preview picture + title for X and Telegram. No tracking, no cookies.
- Hosted on Cloudflare as Worker `tape-site`, same account as the proxy. Deploy: `bun run deploy` in `site/`. “Always Use HTTPS” is on.
- Video: static assets ignore Range requests (tested live), so a file in `site/` may not play on iPhones. Link a poster to the uploaded video, or host the file elsewhere.
- README links to it (done). Add the video link to the README once it's uploaded.
- **Still live as of 15 Dec:** "APK coming soon" in `site/public/index.html:58` and `:292`; no download button, video or GitHub link yet. Fix after the release (Phase 10, step 2), before the video is shared.

**Done when:** on a phone, logged out, `gettape.fun` loads, the video plays, and the APK downloads and installs.

## Phase 10: Final release

- Current release: **v1.0.5** (15 Dec ~23:35), logged-out `releases/latest/download/tape.apk` checked, SHA-256 in the release notes.

- **Code freeze 16 Dec 00:00 IST.** Rebuild signed APK, update release, README, screenshots, video, landing page.
- Full run on phone from README link. **You** update submission by 02:00 IST.

**Order, so no link is ever dead:**

1. **You:** make the repo public. Signed build → GitHub release with `tape.apk`. Check `releases/latest/download/tape.apk` downloads logged out.
2. Landing page: "APK coming soon" → Download APK button (release link), GitHub link. `bun run deploy` in `site/`.
3. **You:** upload the video (YouTube, Loom or X, anyone with the link). Then add its link to the README + landing page, deploy again.
4. **You:** submit on Superteam Earn with all four links:

| Field             | Link                                                                         |
| ----------------- | ---------------------------------------------------------------------------- |
| GitHub repo       | `https://github.com/Jds-23/seeker-widgets` (public)                          |
| APK               | `https://github.com/Jds-23/seeker-widgets/releases/latest/download/tape.apk` |
| Demo video        | the uploaded video link                                                      |
| Project / website | `https://gettape.fun`                                                        |

- gettape.fun is the link for people (end card, X posts); judges install from the repo + APK links.
- Post on X tagging @solanamobile, @coingecko_api, @superteam (track asks to build in public).

## Phase 11: Fresher widgets (done, emulator-tested 15 Dec)

**Why:** judge review: a 30-min refresh feels stale for a trading desk. Android won't refresh widgets more often, and a closed app can't hear screen unlocks.

- Opening Tape refreshes every placed widget whose data is over 5 min old (`use-refresh-widgets-on-open.ts`, in `AppProviders`). One run at a time. Coming back to the front waits 2s first, since Android blocks the network right after the wallet app.
- Every widget shows "Updated HH:MM" (clock time, never goes stale), "Refreshing…" or "Refresh failed · HH:MM" (`widgetStatus` in `widget-parts.tsx`).
- Refresh icon is now a circular arrow (`REFRESH_SVG`). Front Page and Coin Stack footers get one next to their time; Coin Stack's top-right one stays only while loading or failed.

**Done when:** on emulator, open Tape after 5 min → widgets refresh; within 5 min → no fetch; airplane mode → old data + "Refresh failed"; icon tap still refreshes.

## If late

Alerts go first. Then shrink the landing page to headline, video and download button; it can't be dropped, because the video names it. Never cut Phases 1–4.

## Verify end to end

1. Install APK from the README link and from gettape.fun, no dev server.
2. Onboarding shows once. Connect + sign with Fake Wallet, zero SOL.
3. Add widgets; kill app; tap coin → right coin screen.
4. Phone: buy, approve, widget updates, sell all.
5. Paste a coin address → right coin, market cap shown, buy your own amount.
6. Airplane mode: widgets keep saved data, trade shows clear error.

## Known bugs

- **Blank widgets after an app update (open, found 15 Dec).** Some Tape widgets stay empty after the app is reinstalled over itself. Tapping the empty space still opens Tape.
  - Seen on the emulator in 2 of 8 reinstalls of the `main` build, and 3 of 7 with price alerts. So alerts didn't cause it; too few runs to say if they make it more common.
  - In bad runs, fewer widget redraw jobs finish than widgets placed (3 of 11 in the worst one). No crash in the log. Cause not found.
  - First place to look: `HeadlessJsTaskWorker` in `react-native-android-widget`, when many widgets redraw while the app is still starting. A guess, not proven.
  - Should fix itself at the next 30 min update. Not checked.
  - To repeat: `adb install -r` the same APK, wait 25s, then look in `adb shell dumpsys appwidget` for Tape widgets without `views=`.
  - Fix goes in its own branch + PR.

- **Settings shows the wrong version (fixed in 1.0.5).** v1.0.4 on the phone, but Settings says "Tape v1.0.1".
  - Cause: `src/features/settings/settings-feature-entry.tsx:25` reads `package.json` `version`, which was never bumped. Releases only bumped `app.json`, the real Android version.
  - Fix: read `Constants.expoConfig?.version` (expo-constants, already imported there), and set `package.json` to the current version. Ship with the next release.

## Known risks

- Jupiter quoted all 4 ungraduated coins tested; if one has no route → "Not tradable yet".
- Phase 1b adds ~3–4 hours before trading work. Time-box it; trading matters more to judges than polish.
- Free CoinGecko access ends 31 Dec. Winners 22 Dec, so judging is covered; after that the app needs a paid key.
- Seeker push untested; we have no Seeker. README says so if alerts ship.

## Unresolved questions

None block the release.

1. "See the intro again" in Settings, for the video + judges?
2. Alerts: merge before or after the contest?
