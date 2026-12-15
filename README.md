![Tape: big-wallet buys on your Seeker home screen. The Big Wallets, Coin Stack, Trending and Winners widgets](docs/assets/readme-header.png)

**See what big wallets just bought, right on your Seeker home screen. Check the coin. Buy it with your own wallet.**

Tape puts big-wallet buys on your Android home screen. Start with three widgets: **Big Wallets** shows coins that big wallets bought in the last hour, with likely bots left out. **Coin Stack** shows what your own wallet is worth. **Price Alert** shows how close a coin is to your price. Five more show Solana news, new coins, trending memes, the day's winners and any wallet you follow. Tap a coin to check if the team can still mint or freeze it, then buy or sell it: three taps, then approve in your wallet. Swaps go through Jupiter. Widgets refresh about every 30 minutes, so the data is up to 30 minutes old. Market data: Powered by CoinGecko API (GeckoTerminal for onchain data).

▶️ Demo video (2:41): [youtu.be/l9cq6zT87Eg](https://youtu.be/l9cq6zT87Eg)

🌐 Website: [gettape.fun](https://gettape.fun) · 📱 Android APK: [`tape.apk`](https://github.com/Jds-23/seeker-widgets/releases/latest/download/tape.apk) (arm64 and x86_64)

Built for the Long Tail hackathon (CoinGecko × Superteam), Seeker track. Made for Seeker. Submitted to the Solana dApp Store (in review).

| Front Page widget                                                                                | Launch Board widget                                                                         | Coin screen                                                                   |
| ------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| ![Front Page widget with a Solana headline and SOL price chart](docs/screenshots/front-page.png) | ![Launch Board widget with new coins and their progress](docs/screenshots/launch-board.png) | ![Coin screen with price, chart and safety checks](docs/screenshots/coin.png) |

> **Judges: 90-second test** (Android emulator, no SOL needed)
>
> 1. Start an Android emulator (x86_64 image).
> 2. Install Fake Wallet, Solana Mobile's test wallet: [`fakewallet-v1-debug.apk`](https://github.com/solana-mobile/mobile-wallet-adapter/releases/download/v2.2.1/fakewallet-v1-debug.apk) from [mobile-wallet-adapter v2.2.1](https://github.com/solana-mobile/mobile-wallet-adapter/releases/tag/v2.2.1). Drag it onto the emulator, or `adb install fakewallet-v1-debug.apk`.
> 3. Install [`tape.apk`](https://github.com/Jds-23/seeker-widgets/releases/latest/download/tape.apk) the same way.
> 4. Open Tape and tap **Connect wallet**. Pick Fake Wallet and approve. This connects and signs in with Solana in one step.
> 5. Add a widget from the intro (or long-press the home screen → Widgets → Tape).
> 6. Tap a coin on the widget. The coin screen opens with its safety check.
> 7. Tap **Buy**, pick an amount, and see a live Jupiter quote. You don't have to sign.

## Problem

A coin moves. You open a chart app, then a scanner, then your wallet, then a swap. By then it has moved again.

The phone's home screen is the one place you already look all day, and it shows none of this. A normal price widget shows a number, but it can't tell you whether someone can still mint more of the coin, and it can't trade.

## Solution

The loop:

1. **Big Wallets widget.** Coins that big wallets bought in the last hour, with likely bots left out. Bigger bubble, bigger buy; nearer the top, more recent.
2. **Coin screen.** Tap a coin. Price, chart, market cap, liquidity, holders and a safety check. A missing check reads "Not checked", never "safe". It also shows what big wallets bought and sold in the last hour, and the top buyer's total profit.
3. **Buy and sell.** Live quote with the least you'll get, price impact and fees. Pick a preset or type your own amount. Your wallet app signs every trade, through Mobile Wallet Adapter.
4. **Coin Stack widget.** What your wallet is worth, its 24h move and its top five coins. It shows the trade on its next refresh, or when you tap its refresh button.

The rest:

- **Front Page widget.** The top Solana story, and what SOL did after it: "SOL jumped", "SOL dropped" or "SOL shrugged".
- **Launch Board widget.** Brand new coins, and how close each is to graduating.
- **Trending widget.** The four hottest Solana memes and their 24h move.
- **Winners widget.** The day's three biggest gains, on a podium.
- **Price Alert widget.** Your coin walks toward the price you picked, and the widget turns red when it gets there.
- **Follow any wallet by its `.skr` name, right on your home screen.** Search any `name.skr` and tap "Follow in a widget". The dark "Follow a wallet" widget shows that name and its coins, next to your own lavender Coin Stack. Tap it for the wallet's page; the Wallet tab lists everyone you follow. The Portfolio tab and the widget's setup screen also take an address or a `.skr` name.
- **Paste or search.** A coin's address, a pump.fun, DexScreener or GeckoTerminal link, or a name opens the coin.
- **Share to Tape.** Share a link, an address or a `.skr` name to Tape from any app with Android's share sheet.
- **Price alerts.** Set several per coin: pick a preset or type your own price. When the price gets there you get a notification, even with Tape closed. Its button opens the trade, filled in. Nothing sells by itself.
- **Alerts for coins I hold.** Turn it on in Settings. You get a notification when a big wallet buys a coin you hold. If a coin you hold falls 30% in 5 minutes, a dump alarm pops up as a heads-up notification with a "Sell all" button. Your wallet still signs the sale.
- **Am I up?** Profit and average buy price on coins you bought, in the wallet and on the coin.

## Why Tape is different

- **A home screen you act from, not one you decorate.** Every widget leads to a coin you can check and trade.
- **A big-wallet signal with likely bots left out.** Wallets with too many trades or too much profit are left out as likely bots.
- **An honest safety check.** "Not checked" never reads as safe.
- **Trades signed in your own wallet,** through Mobile Wallet Adapter. Swaps go through Jupiter.
- **Your keys never leave your wallet.** Tape and its servers hold no keys or funds.

## How it works

```mermaid
flowchart LR
    H[Home screen widget] -->|tap a coin| C[Coin screen]
    C -->|buy or sell| T[Trade sheet]
    H -->|GET market data| W[Cloudflare Worker]
    C -->|GET market data| W
    W --> CG[(CoinGecko API)]
    T -->|GET /jup/order| W
    W --> J[(Jupiter)]
    T -->|Mobile Wallet Adapter| WL[Your wallet app]
    WL -->|signed transaction| T
    T -->|POST /jup/execute| W
```

1. **Fill the widgets.** Android asks each widget to update every 30 minutes. Opening Tape also refreshes any widget whose data is over 5 minutes old, and each widget has a refresh button next to its "Updated" time. If a refresh fails, the last saved data stays on screen ([`createSnapshotTaskHandler`](src/lib/snapshot-widget.tsx#L33)).
2. **Open a coin.** A tap opens `tape://coin/<mint>`. Winners only come with a CoinGecko ID, so the mint address is looked up first ([`resolveMint`](src/features/coin/data-access/coingecko-coin.ts#L107)).
3. **Check it.** The coin screen loads price and pool data ([`fetchCoin`](src/features/coin/data-access/coingecko-coin.ts#L130)), the safety check ([`fetchCoinSafety`](src/features/coin/data-access/coingecko-coin.ts#L156)) and the last hour's big trades ([`fetchBigTrades`](src/features/whales/data-access/coingecko-whales.ts#L148)).
4. **Get a quote.** The Worker asks Jupiter for an order for your wallet ([`jupiterOrder`](proxy/src/index.ts#L94)). A quote older than 15 seconds is fetched again before you sign, and if you would now get less, Tape stops and shows you the new amounts ([`runTrade`](src/features/trade/trade-sheet.tsx#L139)).
5. **Sign and send.** Your wallet app signs, and the signed transaction goes to Jupiter through the Worker ([`executeSwap`](src/features/trade/util/execute-swap.ts#L27), [`jupiterExecute`](proxy/src/index.ts#L121)). Tape never retries a trade by itself. The Worker holds no wallet keys or funds.

## Rules and messages

What decides which coins you see, and what Tape says when something is wrong.

### Which coins the widgets show

| Widget       | Rule                                                                                                                                                                 | Code                                                                                |
| ------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| Trending     | Started on a launchpad, passes CoinGecko's good trust score filter, $25K+ liquidity, $50K+ 24h volume, and no known mint or freeze authority. Sorted by 24h trending | [`fetchTrendingCandidates`](src/features/memes/data-access/coingecko-memes.ts#L168) |
| Launch Board | Launchpad coins with a pool under 24 hours old, $5K+ liquidity and $10K+ volume. Not safety-checked, and the widget says so                                          | [`fetchBoardCandidates`](src/features/memes/data-access/coingecko-memes.ts#L203)    |
| Winners      | Biggest 24h gains among the 250 largest Solana meme coins, with $50K+ volume                                                                                         | [`fetchWinners`](src/features/memes/data-access/coingecko-memes.ts#L270)            |
| Big Wallets  | Up to 10 coins from Trending and Launch Board. A big trade is at least 1% of the coin's liquidity and at least $500, in the last hour                                | [`fetchBigWallets`](src/features/whales/data-access/coingecko-whales.ts#L170)       |

The top buyer is left out as a likely bot if it has traded over 1,000 tokens or has over $10M in total profit or loss. Tape checks up to three top buyers per coin this way ([`summarize`](src/features/whales/data-access/coingecko-whales.ts#L123)).

### Safety check

Shown on every coin except SOL ([`CoinSafetyCheck`](src/features/coin/ui/coin-ui-details.tsx#L137)).

| Row                   | Answer                                         |
| --------------------- | ---------------------------------------------- |
| More can be minted    | Yes / No / Not checked                         |
| Can freeze your coins | Yes / No / Not checked                         |
| Top 10 wallets hold   | Share of the supply / Not checked              |
| Trust score           | GeckoTerminal's score out of 100 / Not checked |

Below it, always: "Passing these checks doesn’t make a coin safe." The coin's X, Telegram and website links are marked "Added by the coin’s team. Not checked."

### Profit

Profit and average buy price show only when CoinGecko's records cover at least 95% of what you hold. Coins you were sent have no buy price, so Tape shows today's move instead of a made-up profit ([`findAverageBuy`](src/features/portfolio/data-access/coingecko-portfolio.ts#L108)).

### Trading

| Message                                                                                                          | When                                                                     |
| ---------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| "Warning: this trade moves the price against you. You lose about X% of its value."                               | Price impact of 5% or more                                               |
| "Not enough SOL for this. We keep 0.01 SOL back for fees."                                                       | The amount would leave less than 0.01 SOL                                |
| "Not tradable yet. Jupiter has no way to swap this coin right now."                                              | Jupiter has no route                                                     |
| "The price changed. Check the new amounts."                                                                      | The quote was too old and the new one gives you less                     |
| "You rejected it. Nothing was sent."                                                                             | You declined in your wallet                                              |
| "The price expired before it was sent. Nothing was swapped."                                                     | Jupiter says the order expired                                           |
| "The price moved too much or the coin blocked the trade, so Solana reversed it. Only the network fee was spent." | The trade failed on Solana                                               |
| "Check your wallet activity"                                                                                     | No clear answer. It may still go through, so Tape doesn't call it failed |

### Price alerts

A second Worker, [`alerts`](alerts), checks prices every 30 seconds while any alert exists, and sends one Firebase notification when a price is reached ([`Alerts`](alerts/src/alerts.ts#L24)).

- It stores the phone's notification token, the coin and its symbol, the target price, and whether the button says "Sell half" or "Buy". Never your wallet address.
- For "Alerts for coins I hold", the app sends only the coin addresses you hold, never the wallet address. The Worker watches them for big buys and for a 30% fall in 5 minutes ([`watch`](alerts/src/watch.ts)).
- Up to 10 alerts per phone and 100 coins overall. An alert is deleted once it's sent, or after 30 days.
- A price that jumps past your target and back within 30 seconds can be missed.
- If you force-stop Tape, Android blocks its notifications until you open it again.

## Built with CoinGecko

Powered by CoinGecko API (GeckoTerminal for onchain data). All market data in Tape comes from CoinGecko: prices, charts, headlines and wallet values. Only the swap quotes come from Jupiter. The app calls it through the Cloudflare Worker in [`proxy`](proxy), so the API key never ships in the app. Price alerts are the exception: their own Worker in [`alerts`](alerts) calls CoinGecko directly.

| What Tape shows                                            | CoinGecko endpoint                                            | Code                                                                                                                                                         |
| ---------------------------------------------------------- | ------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Headlines on Front Page                                    | `/news`                                                       | [`fetchSolanaNews`](src/features/news/data-access/coingecko-news.ts#L35)                                                                                     |
| SOL price around each story, and the SOL chart             | `/coins/solana/market_chart`                                  | [`fetchSolanaNews`](src/features/news/data-access/coingecko-news.ts#L35), [`fetchCoinChart`](src/features/coin/data-access/coingecko-coin.ts#L175)           |
| Winners                                                    | `/coins/markets`                                              | [`fetchWinners`](src/features/memes/data-access/coingecko-memes.ts#L270)                                                                                     |
| A winner's mint address                                    | `/coins/{id}`                                                 | [`resolveMint`](src/features/coin/data-access/coingecko-coin.ts#L107)                                                                                        |
| Trending coins and new launches                            | `/onchain/pools/megafilter`                                   | [`fetchPools`](src/features/memes/data-access/coingecko-memes.ts#L102)                                                                                       |
| Price, market cap, liquidity, logo and graduation progress | `/onchain/networks/solana/tokens/multi/{addresses}`           | [`fetchCoin`](src/features/coin/data-access/coingecko-coin.ts#L130)                                                                                          |
| Mint and freeze authority, holders, trust score, links     | `/onchain/networks/solana/tokens/{address}/info`              | [`fetchCoinSafety`](src/features/coin/data-access/coingecko-coin.ts#L156)                                                                                    |
| Coin and portfolio charts                                  | `/onchain/networks/solana/tokens/{address}/ohlcv/{timeframe}` | [`fetchTokenCloses`](src/features/portfolio/data-access/coingecko-portfolio.ts#L176)                                                                         |
| Big buys and sells in the last hour                        | `/onchain/networks/solana/tokens/{address}/trades`            | [`fetchLastHourTrades`](src/features/whales/data-access/coingecko-whales.ts#L67)                                                                             |
| Prices for alerts                                          | `/onchain/simple/networks/solana/token_price/{addresses}`     | [`fetchPrices`](alerts/src/prices.ts#L7)                                                                                                                     |
| Wallet value and holdings                                  | `/onchain/wallets/{address}/balances`                         | [`fetchPortfolio`](src/features/portfolio/data-access/coingecko-portfolio.ts#L119)                                                                           |
| Profit per coin, a top buyer's profit, spotting bots       | `/onchain/wallets/{address}/pnl`                              | [`fetchPortfolio`](src/features/portfolio/data-access/coingecko-portfolio.ts#L119), [`fetchWallet`](src/features/whales/data-access/coingecko-whales.ts#L93) |
| Finding a coin by name, link or pool address               | `/onchain/search/pools`                                       | [`searchCoins`](src/features/search/data-access/coingecko-search.ts#L69), [`findMintByPool`](src/features/search/data-access/coingecko-search.ts#L53)        |

The Worker allows only the paths the app needs ([`ROUTES`](proxy/src/index.ts#L23)), caches answers briefly and limits requests per IP.

### Data retention

CoinGecko data is cached on the phone (widget snapshots, coin logos) and on our servers (the Worker's edge cache, price-alert records). This is for the hackathon.

- We delete the server-side caches and alert records after 22 Dec 2026.
- The app keeps only the latest snapshot for each widget, and replaces it on every refresh.
- Uninstalling Tape removes everything it stored on the phone.

## Built for Solana Mobile

- **Mobile Wallet Adapter.** Connect, Sign in with Solana and trade signing all go through your own wallet app, using [@wallet-ui/react-native-kit](https://wallet-ui.dev/). Tape never sees a private key.
- **Follow wallets by `.skr` name.** Tape turns a `name.skr` into its owner's wallet ([`resolve-wallet-input.ts`](src/features/wallet/data-access/resolve-wallet-input.ts)) and shows it in its own Portfolio widget, from search, the Portfolio tab, the widget's setup screen or the share sheet.
- **Share sheet.** "Open in Tape" takes shared links, addresses and `.skr` names from any app.
- **Android home screen.** Native widgets open the matching coin in the app.
- **From the Solana Mobile template.** The "Seeker verified" badge for a wallet that holds a Seeker Genesis Token ([`useHasSeekerGenesisToken`](src/features/wallet/data-access/use-has-seeker-genesis-token.ts#L7)) and the wallet's primary `.skr` name in the Wallet tab ([`useGetPrimarySkrDomain`](src/features/wallet/data-access/use-get-primary-skr-domain.ts#L7)) came with the template.

## Try it

1. Install the APK. Android may ask you to allow installs from your browser.
2. Open Tape. The intro connects a wallet and adds your first widget. You can skip both.
3. Connect later in the **Wallet** tab. Signing in costs no SOL, and that wallet fills the Coin Stack widget.
4. Tap any coin on a widget to open it.

Trades use real SOL on Solana mainnet. New coins are very risky, and nothing in Tape is financial advice.

## Run locally

You need Node.js, [Bun](https://bun.sh) for the Worker, and the Android SDK.

1. Deploy the Worker. You need a Cloudflare account, a CoinGecko API key (Analyst plan) and a Jupiter API key.

   ```bash
   cd proxy
   bun install
   ```

   Put `COINGECKO_API_KEY` and `JUPITER_API_KEY` in `proxy/.dev.vars`, which is gitignored. Then:

   ```bash
   bun run deploy --secrets-file .dev.vars
   ```

   Later deploys keep the secrets, so `bun run deploy` is enough.

2. In the project root, copy `.env.example` to `.env` and set `EXPO_PUBLIC_COINGECKO_PROXY_URL` to the URL the Worker
   printed.

3. Build and run the app.

   ```bash
   npm install
   npm run android
   ```

Price alerts are optional. Without `EXPO_PUBLIC_ALERTS_URL`, the app hides them. To run your own:

1. In Firebase, add an Android app with the package name `com.jds23.tape` (or your own), and replace `google-services.json` with yours. It ships inside the APK, so it isn't secret. Limit its API key to the Firebase Installations and FCM Registration APIs in Google Cloud.
2. Create a service account key in Firebase and keep it out of the repo. Put `COINGECKO_API_KEY` and `FCM_SERVICE_ACCOUNT` (the whole JSON file, on one line in single quotes) in `alerts/.dev.vars`, which is gitignored.
3. Run `bun install` and `bun run deploy --secrets-file .dev.vars` in `alerts/`, then set `EXPO_PUBLIC_ALERTS_URL` in `.env` to the URL it prints.

Tape uses native modules, so it needs this development build and does not run in Expo Go.

### Build a signed APK

Anything named `EXPO_PUBLIC_` ends up inside the APK. The command below blanks the devnet RPC URL, because a custom one
often contains a key.

```bash
npx expo prebuild -p android --clean
rm -rf node_modules/.cache/metro
cd android
read -rs "STORE_PASS?Keystore password: "
EXPO_PUBLIC_SOLANA_DEVNET_RPC_URL= ./gradlew :app:assembleRelease \
  -PreactNativeArchitectures=arm64-v8a,x86_64 \
  -Pandroid.injected.signing.store.file="$HOME/tape-release.jks" \
  -Pandroid.injected.signing.store.password="$STORE_PASS" \
  -Pandroid.injected.signing.key.alias=tape \
  -Pandroid.injected.signing.key.password="$STORE_PASS"
unset STORE_PASS
```

The `read` line is for zsh. The APK lands in `android/app/build/outputs/apk/release/`.

## Layout

- `src/app/`: screens and links, with Expo Router.
- `src/features/`: one folder per feature: `news`, `memes`, `whales`, `portfolio`, `coin`, `search`, `trade`, `alerts`, `wallet`, `onboarding` and more. Widgets live in each feature's `widget/` folder.
- `src/lib/`: colours, fonts, the CoinGecko client and shared widget parts.
- `proxy/`: Cloudflare Worker that calls CoinGecko and Jupiter and holds the API keys.
- `alerts/`: Cloudflare Worker that watches prices and sends the alert notifications.
- `site/`: the landing page at [gettape.fun](https://gettape.fun).

## Built during the hackathon vs. reused

The widgets, coin screen, search, trading, big wallets, onboarding, price alerts, alerts for coins you hold, following wallets by `.skr` name, the share sheet, `proxy/`, `alerts/` and `site/` were written during the hackathon (see the commit history).

Scaffolded with `npx solana-mobile@latest create` (Expo Kit Wallet). The untouched template is commit [`3d442a2`](https://github.com/Jds-23/seeker-widgets/commit/3d442a2). It already had wallet connect and sign-in, the `.skr` name, the "Seeker verified" badge and wallet activity.

Reused: [Expo](https://expo.dev), [@solana/kit](https://www.solanakit.com/), [@wallet-ui/react-native-kit](https://wallet-ui.dev/), [react-native-android-widget](https://github.com/sAleksovski/react-native-android-widget), [Uniwind](https://uniwind.dev/), the CoinGecko API (GeckoTerminal for onchain data), the [Jupiter](https://jup.ag) Swap API and [Cloudflare Workers](https://workers.cloudflare.com). Fonts: Anybody and Figtree.

## Limitations and next steps

- **Not tested on a Seeker.** So far Tape has run on an Android emulator, including real buys and sells on mainnet.
- **Solana and Android only.**
- **Widgets aren't live.** They update about every 30 minutes, whenever you open Tape, or when you tap refresh.
- **Big wallet totals can be low.** Tape reads the latest big trades from the last hour and leaves out likely bots.
- **In review on the Solana dApp Store.** Until it's approved, install is the APK.
- **Price alerts are new.** They have been tested on an emulator, not on a Seeker.
- **Next:** check that alert notifications arrive on a real phone with Tape swiped away.

## Roadmap

- A live coin screen, and fresher widgets.
- Sharper rug checks: how much the dev sold, snipers, and liquidity.
- Perks for Seeker Genesis Token holders, verified on the server.
- Buy and sell straight from a notification.

## Team

Joydeep Singha ([@Jds-23](https://github.com/Jds-23)): solo.

Powered by [CoinGecko API](https://www.coingecko.com/en/api) (GeckoTerminal for onchain data).
