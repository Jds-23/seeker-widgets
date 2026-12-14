# Tape

Tape puts a small trading desk on your Android home screen. Widgets show Solana news, new coins, trending memes and your
wallet. Tap a coin to check it, then buy or sell it with your own wallet.

**[Download the Android APK](https://github.com/Jds-23/seeker-widgets/releases/latest/download/tape.apk)** (arm64 and
x86_64)

Website: [gettape.fun](https://gettape.fun)

| Front Page widget                                                                                | Launch Board widget                                                                         | Coin screen                                                                   |
| ------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| ![Front Page widget with a Solana headline and SOL price chart](docs/screenshots/front-page.png) | ![Launch Board widget with new coins and their progress](docs/screenshots/launch-board.png) | ![Coin screen with price, chart and safety checks](docs/screenshots/coin.png) |

## What it does

- **Front Page widget:** the top Solana story, and what SOL did after it.
- **Launch Board widget:** brand new coins, and how close each is to graduating.
- **Trending widget:** the four hottest Solana memes and their 24h move.
- **Winners widget:** the day's three biggest gains, on a podium.
- **Big Wallets widget:** coins that big wallets bought in the last hour. Bigger bubble, bigger buy; nearer the top, more
  recent.
- **Coin Stack widget:** what a wallet is worth, its 24h move and its top five coins.
- **Paste or search:** a coin's address, a pump.fun or DexScreener link, or a name opens the coin.
- **Am I up?:** profit and average buy price on coins you bought, in the wallet and on the coin.
- **Coin screen:** price, chart, liquidity, and whether anyone can still mint or freeze the coin. A missing check reads
  "Not checked", never "safe". It also
  shows what big wallets bought and sold in the last hour, and the top buyer's total profit.
- **Buy and sell:** live quote with minimum received, price impact and fee. Your wallet app signs every trade.

## Try it

1. Install the APK. Android may ask you to allow installs from your browser.
2. Open Tape. The intro connects a wallet and adds your first widget. You can skip both.
3. Connect later in the **Wallet** tab. Signing in costs no SOL, and that wallet fills the Coin Stack widget.
4. Tap any coin on a widget to open it.

Trades use real SOL on Solana mainnet. New coins are very risky, and nothing in Tape is financial advice.

## How CoinGecko API is used

All market data comes from the CoinGecko API. The app calls it through the Cloudflare Worker in [`proxy`](proxy), so the
API key never ships in the app.

| Endpoint                                                      | Used for                                                        |
| ------------------------------------------------------------- | --------------------------------------------------------------- |
| `/news`                                                       | Headlines on Front Page                                         |
| `/coins/solana/market_chart`                                  | SOL price around each story, and the SOL chart                  |
| `/coins/markets`                                              | Winners: biggest gains among Solana meme coins                  |
| `/coins/{id}`                                                 | Finding a winner's mint address                                 |
| `/onchain/pools/megafilter`                                   | Trending coins and new launches                                 |
| `/onchain/networks/solana/tokens/multi/{addresses}`           | Price, liquidity, logo and graduation progress                  |
| `/onchain/networks/solana/tokens/{address}/info`              | Mint and freeze authority, top 10 holders, trust score          |
| `/onchain/networks/solana/tokens/{address}/ohlcv/{timeframe}` | Coin and portfolio charts                                       |
| `/onchain/networks/solana/tokens/{address}/trades`            | Big buys and sells in the last hour                             |
| `/onchain/wallets/{address}/balances`                         | Wallet value and holdings                                       |
| `/onchain/wallets/{address}/pnl`                              | Profit per coin and wallet, a top buyer's profit, spotting bots |
| `/onchain/search/pools`                                       | Finding a coin by name, link or pool address                    |

The Worker allows only the paths the app needs, caches answers briefly, and limits requests per IP.

## How Solana Mobile is used

- **Mobile Wallet Adapter:** connect, Sign in with Solana and trade signing all go through the user's own wallet app, using
  [@wallet-ui/react-native-kit](https://wallet-ui.dev/). Tape never sees a private key.
- **Seeker Genesis Token:** a wallet that holds one gets a "Seeker verified" badge.
- **`.skr` domains:** the wallet's primary `.skr` name is shown when it has one.
- **Android home screen:** native widgets open the matching coin in the app.

We don't own a Seeker, so Tape has not been tested on one.

Swaps come from [Jupiter](https://jup.ag). The Worker requests the order, the wallet signs it, and Jupiter sends it.

## Run it from source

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

## Built with

[Expo](https://expo.dev), [@solana/kit](https://www.solanakit.com/),
[@wallet-ui/react-native-kit](https://wallet-ui.dev/),
[react-native-android-widget](https://github.com/sAleksovski/react-native-android-widget),
[Uniwind](https://uniwind.dev/) and [Cloudflare Workers](https://workers.cloudflare.com).

Data provided by [CoinGecko](https://www.coingecko.com).
