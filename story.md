# Tape: the story, the loop, and what breaks it

Three reviewers read Tape's code and docs (read-only) on 16 Dec 2026: a UX designer, a product marketer, and a product engineer. They were asked what Tape's story is, which use cases bring people back to the widget, what the flow should be, and what breaks it. This merges their answers. 6 claims were spot-checked against the code and all held.

## 1. The story

**Where Tape stands today.** Tape is a set of good widgets plus an honest trade flow, pitched as a "trading desk". That phrase belongs to the rival, PlotRelay. The "whale alarm" hook isn't what the app shows first:

- The welcome screen says "Your home screen is the trading desk" and leads with Front Page.
- Onboarding offers Trending (or Coin Stack), never Big Wallets.
- The actual alarm, "Alerts for coins I hold", is off by default and sits in Settings.
- Nothing calls a user back except a one-shot price alert.

**The story all three agree on.**

> Your Seeker home screen tells you when big wallets buy, and taps you on the shoulder when they buy a coin you hold, or when it crashes. One tap opens the coin and tells you what Tape could check (mint, freeze, top holders) and what it couldn't. Your own wallet signs the trade. After that, Tape keeps watching that coin for you.

**One-liner (marketing's pick, honest today):** "See what big wallets just bought, right on your Seeker home screen. Check the coin. Buy it with your own wallet."
**Push and video-hook line:** "Your Seeker home screen tells you when big wallets buy your coins."

**Positioning**

- **PlotRelay** is a home screen you decorate. Tape is a home screen that tells you when to look.
- **Telegram bots** wait for a pasted contract and often trade from a wallet they control. Tape finds the coin first, says what it couldn't check, and your wallet signs. It is slower, and says so.
- **DexScreener and Phantom** come after Tape. Tape is the step before both.

**Not the target:** pro snipers. Data that is 1–30 min old loses to bots. Say so.

## 2. Copy that overclaims today (fix before anything else)

| Claim                                                                | Problem                                                                                                                                    | Replace with                                    |
| -------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------- |
| "check it can't be rugged" (README line 3, site hero)                | The app itself says passing the checks doesn't make a coin safe                                                                            | "check if the team can still mint or freeze it" |
| "buy in three taps"                                                  | From a widget: bubble → Buy → Review in wallet, then approve in the wallet. So it's 3 taps only with the default amount, plus the approval | "three taps, then approve in your wallet"       |
| "whale"                                                              | A "big" buy can be $500 (≥1% of liquidity)                                                                                                 | "big wallets" / "big buys"                      |
| "bots filtered out"                                                  | It's a heuristic on the top 3 buyers                                                                                                       | "likely bots left out"                          |
| "just bought"                                                        | Widgets refresh about every 30 min                                                                                                         | "in the last hour"                              |
| "trading desk" (site title, README image alt, welcome screen, video) | PlotRelay's line                                                                                                                           | "Big-wallet buys on your Seeker home screen"    |
| "Rug alarm"                                                          | It is a 30% drop in 5 min (`alerts/src/watch.ts:16`), not rug detection                                                                    | "Dump alarm"                                    |
| "Seven widgets" (README, site)                                       | There are 8                                                                                                                                | Lead with 3, "and five more"                    |

## 3. Personas and use cases

**Primary persona:** a Seeker owner who dabbles in memes. They have SOL, maybe an SKR airdrop, and 2–6 memes, and use Phantom or Seed Vault. They don't run a Telegram bot.
**Secondary:** a casual trader who follows wallets.

| #   | Persona           | Trigger                                                     | Surface                    | Action                                                | Why they come back                                                          | Real today?                                                                                  |
| --- | ----------------- | ----------------------------------------------------------- | -------------------------- | ----------------------------------------------------- | --------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| A   | Holder of 3 memes | Push: "A big wallet bought $4.2K of PNUT", a coin they hold | Notification → coin screen | Trade sheet opens filled in, they sign                | Pushes fire only on their own coins, and the dump alarm guards the downside | **Partial:** off by default, the watch expires after 7 days, pushes not seen on a real phone |
| B   | Morning glance    | Coffee, home screen                                         | Coin Stack + Front Page    | Taps a coin: "Am I up?", sells 25%                    | A habit with no app to open                                                 | **Partial:** widgets refresh about every 30 min, and old data looks fresh                    |
| C   | Bus glance        | A big bubble: "$19.9K CALYPSO"                              | Big Wallets widget         | Coin → check → buy                                    | Should be: the done step turns on watching this coin                        | **Promised:** nothing calls them back, and the trade ends at "Done"                          |
| D   | Follows a friend  | A friend shares `bob.skr`                                   | Follow widget              | Today: sees bob's net worth (not something to act on) | Should be: "bob.skr bought WIF · 6m ago", plus a push                       | **Promised:** no follow push, and the widget shows value, not buys                           |
| E   | Target trader     | Sets +10% / −10% on BONK                                    | Price Alert push           | Fires, trade sheet filled in                          | One-shot: the alert is deleted after firing (`alerts.ts:194`)               | **Real on emulator, not on phones**                                                          |

## 4. Flows

**Day 1 (goal: first value inside 60 seconds)**

1. **Welcome:** one Big Wallets widget, live or as a sample, with the one-liner as the title. One button.
2. **Connect wallet:** if there's no wallet, name Fake Wallet first on an emulator. Sign in.
3. **Turn on the alarm:** "Ping me when big wallets buy what I hold, or it drops 30%." Ask for the notification permission here (`turnWatchOn`).
4. **Add Big Wallets:** not Trending, not Coin Stack. With no coins: "Watch what big wallets buy first". This is also the judges' path on an emulator with Fake Wallet.
5. **On the home screen:** "Tap a bubble to check it." While it loads: "Looking for big buys…".
6. **Tap a bubble:** the coin opens with a banner, "Big wallets bought $19.9K · 12 min ago · 3 buyers". Then the verdict chip ("3 of 4 checks pass · not a guarantee"), then the chart.
7. **Buy → approve:** the done step offers "Watch this coin for me" (dump alarm + a +50% alert) and "Back to home screen".

**Day 7**

1. Push: "A big wallet bought $8K of BONK (you hold it)." Tap.
2. BONK opens with the whale banner and "You're up $42".
3. "Sell half" or "Add 0.1 SOL": one tap into a filled-in sheet.
4. Home screen: Big Wallets on top. Coin Stack shows "2 of your coins had big buys today". Follow shows "bob.skr bought WIF · 6m".
5. Weekly push: "Big wallets bought 14 coins this week. 9 are up. You caught 2."

**Day 7 as the code behaves today:** the widgets keep refreshing as best Android allows, and some go blank after an update. The held-coin watch is quietly deleted after 7 days without an app open. Nothing proactive brings the user back.

## 5. Caveats and solutions (ranked by impact × ease)

**Before shipping anything else (all S)**

| #   | Issue                                                                                                             | Evidence                                                          | Fix                                                                                                                    |
| --- | ----------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| 1   | The hook copy overclaims                                                                                          | Section 2                                                         | Use the replacement lines                                                                                              |
| 2   | Pushes are data-only, never seen on a real phone with Tape swiped away                                            | `alerts/src/push.ts:29-33`                                        | Add `android.notification` (title, body, `channel_id`, tag, click action), keep `data` for routing. Test on your phone |
| 3   | The held-coin watch expires after 7 days, and the background refresh never re-syncs it                            | `alerts/src/watch.ts:10,128`; `widget-task-handler.tsx:112-135`   | Call `syncWatch` from the background portfolio refresh and on every app open                                           |
| 4   | The alarm is off by default and buried in Settings; onboarding never asks for notifications                       | `watch-store.ts:35`; `settings-feature-entry.tsx`                 | An alarm step in onboarding. Move Cluster under Advanced                                                               |
| 5   | Onboarding never offers the hero widget, and the welcome screen says "trading desk"                               | `onboarding-ui-start.tsx:14-17`; `onboarding-ui-welcome.tsx:43`   | Big Wallets first everywhere. New welcome title                                                                        |
| 6   | Judges with Fake Wallet have no mainnet coins, so they land on "No coins yet" → Trending                          | `onboarding-ui-no-coins.tsx`                                      | "Watch what big wallets buy" adds Big Wallets                                                                          |
| 7   | **Rate-limit namespace `7305125` is shared** by the proxy's new global limit (from tonight) and the alerts Worker | `proxy/cloudflare.config.ts:16`; `alerts/cloudflare.config.ts:12` | Give the proxy a new ID and redeploy. My mistake: fix first                                                            |
| 8   | `/watch` doesn't verify the push token; junk can fill the global 200-coin cap                                     | `alerts/src/index.ts:41-48`                                       | Firebase dry-run like `/alerts`, cap per token, 409 when full                                                          |
| 9   | Old data looks fresh: "Updated 14:32" has no date, and "Last hour" stays even when hours old                      | `widget-parts.tsx:25-34`; `big-wallets-widget.tsx:82`             | "12m ago" / "Yesterday 14:32". Dim after 45 min, and "As of 14:05"                                                     |
| 10  | The coin screen buries the check at the bottom, and a widget tap loses the "why you're here"                      | `coin-ui-details.tsx:70-93`; `big-wallets-widget.tsx:162`         | Verdict chip under the price. `?from=whale` banner                                                                     |
| 11  | The trade ends at "Done"                                                                                          | `trade-sheet.tsx:346-353`                                         | "Watch this coin for me" + "Back to home screen"                                                                       |
| 12  | Price alerts are one-shot                                                                                         | `alerts.ts:194`                                                   | After the push: "since your alert: +18%", "set the next one"                                                           |
| 13  | Price Alert widget: "Tap to pick a coin" doesn't open a picker, and "10% to go" has no direction                  | `price-alert-widget.tsx:80,104-105,160`                           | Open search in pick mode. "↑ 10% to go"                                                                                |
| 14  | Trending colour comes from the coin, not the direction, so −56% looks like +88%                                   | `trending-widget.tsx:98,130-135`                                  | Arrow or red/green chip                                                                                                |
| 15  | Names don't match (Launch Board/Launches, Front Page/The Daily SOL, Winners/Today's winners)                      | `widget-catalog.ts:27-51`                                         | One name per widget everywhere                                                                                         |
| 16  | Preview images are out of date (up arrow, "CoinGecko")                                                            | `assets/widget-preview/*`                                         | Regenerate (onboarding, Widgets tab, site)                                                                             |
| 17  | Dump alarm false positives on thin coins; "Sell all" pre-fills 100%                                               | `watch.ts:16,157`                                                 | Require 2 samples or a liquidity drop. Show "down X% from $Y"                                                          |
| 18  | Foreground pushes are shown again on the price channel, so rug alarms lose MAX importance                         | client `push.ts:24-46`                                            | Drop the re-schedule                                                                                                   |
| 19  | Price alerts send up to 100 coins in one call, while the watch path splits into 30s                               | `alerts.ts:146-147`                                               | Reuse the 30-coin split                                                                                                |
| 20  | Deleting data after 22 Dec is a manual promise                                                                    | `README.md`                                                       | Cron purge                                                                                                             |

**Bigger (M)**

| #   | Issue                                                                                                                                                         | Fix                                                                         |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| 21  | The "whale alarm" is a 30-min pull widget, with no discovery push                                                                                             | Big swing 2                                                                 |
| 22  | Each phone computes Big Wallets itself: about 25 CoinGecko calls per refresh per user. Analyst has a monthly credit budget, and 500/min is only a burst limit | Big swing 1                                                                 |
| 23  | Blank widgets after an app update                                                                                                                             | On `MY_PACKAGE_REPLACED`, render from cached snapshots. Retry once          |
| 24  | Follow shows net worth, not buys                                                                                                                              | "bought X · 6m ago" + push (Big swing 3)                                    |
| 25  | Five 4×3 widgets, no small sizes: a home screen fits about two                                                                                                | Trim the lineup (section 6). 2×2 Big Wallets                                |
| 26  | All alerts run in one Durable Object; caps of 100/200 coins for everyone; rug pushes past about 400 holders miss the window                                   | FCM topics per coin (`rug-{mint}`, `whale-{mint}`), shard by token          |
| 27  | Per-IP limit of 120/min vs carrier NAT; the "global" limit is per Cloudflare location                                                                         | One `/snapshot` call per refresh. Install-ID keys. A Durable Object counter |
| 28  | Jupiter routes are open to anyone with our key, limited only per IP                                                                                           | Signed install token / attestation                                          |
| 29  | No share-out: the share sheet only brings links in                                                                                                            | Big swing 6                                                                 |
| 30  | No instrumentation at all                                                                                                                                     | Section 7                                                                   |

## 6. Widget lineup

| Widget             | Verdict                                                                                        | Name                                               |
| ------------------ | ---------------------------------------------------------------------------------------------- | -------------------------------------------------- |
| Big Wallets        | **Hero.** First in onboarding, the catalog and the site. 2×2 size, relative times, safety ring | Big Buys (UX: Whale Alarm; marketing: On the Tape) |
| Coin Stack         | Keep. Second after connect. Add "big buys in your coins today"                                 | My Bag                                             |
| Follow a wallet    | Keep, reframe: last buy, not net worth                                                         | Their Bag / Wallet Watch                           |
| Price Alert        | Keep, smaller                                                                                  | Price Alert                                        |
| Trending + Winners | **Merge** into one with a Hot / Top gains toggle (the Front Page `NEXT_STORY` pattern)         | Movers                                             |
| Launch Board       | Optional, out of onboarding (it works against the check-first promise). Label liquidity        | Just Launched                                      |
| Front Page         | Optional. Tapping opens SOL in Tape, not the browser                                           | Front Page                                         |

Net: 4 core (Big Buys, My Bag, Their Bag, Price Alert) + Movers + Just Launched + Front Page as extras. The site says "One alarm, three helpers".

## 7. Big swings

| #   | Idea                                                             | Why                                                                                                         | How (reuse)                                                                                                                                                                                                                                                                                   | Effort |
| --- | ---------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------ |
| 1   | **Server "tape tick"**                                           | CoinGecko cost becomes flat per tick, not per user. Widgets fresh in 5–15 min. Base for 2–4                 | Cron Worker every 2–5 min computes Big Wallets / Trending / Launches / Winners / news once (port `coingecko-whales.ts`; half is in `alerts/src/whales.ts`). KV `/snapshot`. FCM topic `widgets-tick` every 15 min → `refreshPlaced*` (like `alert-task.ts`). Fallback: `expo-background-task` | L      |
| 2   | **Real whale alarm**                                             | Makes the hook true                                                                                         | The tick sees a non-bot buy over a tier ($5k / $25k / $100k, chosen in the app). Topic push with "Check" / "Buy 0.1 SOL" (`alert-responses.tsx` routing exists). Max 3/day, quiet hours, morning digest                                                                                       | M      |
| 3   | **Follow pushes: "alice.skr just bought BONK"**                  | The only Seeker-native loop Tape owns                                                                       | Register followed addresses with the token. Diff balances every 10–15 min, or an RPC webhook (zero CoinGecko credits). `sendFcm` → `refreshFollowWidget`. Cap of 5 follows                                                                                                                    | M      |
| 4   | **Receipts** ("WIF since the whale buy: +42%")                   | A reason to come back tomorrow, and proof the bot filter works                                              | Store each signal with its price. Check at 1 h / 24 h. Scorecard row on Big Buys, weekly hit rate                                                                                                                                                                                             | S–M    |
| 5   | **Alarm-first onboarding + sample alarm**                        | Judges never see a push in 90 s                                                                             | Step after connect: `turnWatchOn()` + `addWidget(BIG_WALLETS)` + a local notification built from the current snapshot, linking to `tape://coin/<mint>?from=whale`                                                                                                                             | S–M    |
| 6   | **Share a coin card** (outbound loop)                            | Nothing goes out today                                                                                      | Coin screen → image card: coin, "big wallet bought $X · 14m ago", mint/freeze answers incl. "Not checked", `gettape.fun/c/<mint>`. Never says "safe"                                                                                                                                          | M      |
| 7   | **Live "Tape" home tab**                                         | The first screen should be the product, not a widget catalog. It also works when a launcher refuses pinning | Render the widget stores as a ticker (`WhaleUiBigTrades` rows). The catalog becomes an "Add widgets" sheet                                                                                                                                                                                    | M      |
| 8   | **Close the loop after every trade**                             | Day-7 retention depends on watching what you bought                                                         | Done step: `turnWatchOn` + `saveAlert` at +50%. Coin screen says "Watching CALYPSO"                                                                                                                                                                                                           | S      |
| 9   | **Seekers are buying** (Phase 17)                                | A signal nobody else has, and the Seeker bonus                                                              | As planned, counts only. Don't claim it until built                                                                                                                                                                                                                                           | L      |
| 10  | **Tape fee** about 0.5% via Jupiter referral, shown in the quote | Answers the investor review                                                                                 | `proxy/src/index.ts` order route                                                                                                                                                                                                                                                              | S–M    |

## 8. Metrics (none today)

A random install ID kept in MMKV and rotated every 30 days. No wallet address, no IP stored. Counters go to Workers Analytics Engine through `POST /m`, once a day plus on app open. One onboarding line: "Send anonymous usage counts" (on by default, can be turned off).

1. **D1 / D7 / D30:** app opens, and separately installs with a widget that rendered.
2. **Widget freshness:** each placed widget's age when the app opens. Background refreshes per day against the expected 48 (measures Doze and blank widgets).
3. **Push funnel:** sent (server) → delivered → opened, by kind.
4. **Tap-through by source:** `?src=<widget|push|search|share>` on `coinUri`.
5. **Trades per weekly active install**, plus CoinGecko credits per active install per day.

## 9. What it means for the video

Lead with the push, not the widget gallery. Show connect + sign-in (the rules require it), and drop "trading desk", "can't be rugged" and the template Genesis Token badge line.

| Time      | On screen                                                 | Voice idea                                                        |
| --------- | --------------------------------------------------------- | ----------------------------------------------------------------- |
| 0:00–0:08 | A push lands: "A big wallet bought $X of [coin you hold]" | "A big wallet just bought a coin I hold. My home screen told me." |
| 0:08–0:18 | Title + one-liner                                         | "This is Tape…"                                                   |
| 0:18–0:30 | Four apps pile up                                         | "Usually that's four apps, and by then it's moved."               |
| 0:30–0:45 | **Connect + Sign in with Solana**                         | "Connect once. It signs you in. No keys leave your wallet."       |
| 0:45–1:00 | Big Wallets bubbles, "likely bots left out"               | "Big buys in the last hour…"                                      |
| 1:00–1:20 | Coin check incl. a "Not checked" row                      | "If Tape can't tell, it says so. Never 'safe'."                   |
| 1:20–1:45 | Buy → least you'll get → approve → mainnet                | "Your wallet signs. A real swap."                                 |
| 1:45–1:55 | Coin Stack → "Am I up?"                                   |                                                                   |
| 1:55–2:05 | Dump alarm heads-up → "Sell all" → wallet                 | "Nothing sells by itself."                                        |
| 2:05–2:15 | Share sheet "Open in Tape" + `.skr` follow                | "Made for Seeker."                                                |
| 2:15–2:25 | CoinGecko endpoints per screen                            |                                                                   |
| 2:25–2:30 | gettape.fun                                               |                                                                   |

Problems in the current cut: it says the template's Genesis Token gives a badge, it doesn't show connect + sign-in, it uses "trading desk", and it has a 4-widget montage.

## 10. Suggested order

1. Fix the namespace clash (#7), with a proxy redeploy.
2. Copy pass: section 2 lines in README, site, `onboarding-ui-welcome.tsx`, meta tags.
3. Onboarding: Big Wallets first, alarm step, no-coins path (#4–6).
4. Push reliability: `notification` payload + watch re-sync (#2–3), then the test on your phone.
5. Loop closers: trade done step, coin banner + verdict chip, stale dimming (#9–11).
6. Then the big swings: 1 → 2 → 3 → 4.
