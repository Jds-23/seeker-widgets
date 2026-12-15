'use no memo'
// Widget components must stay plain functions: react-native-android-widget renders them outside React, so
// React Compiler's memoization hooks would throw "Invalid Hook Call".

import { FlexWidget, OverlapWidget, SvgWidget } from 'react-native-android-widget'

import type { PortfolioSnapshot } from '@/features/portfolio/data-access/coingecko-portfolio'
import { formatChangeToday, formatUsd } from '@/features/portfolio/util/format-portfolio'
import { Coin, MAX_COINS } from '@/features/portfolio/widget/portfolio-widget'
import type { WalletTarget } from '@/features/wallet/data-access/resolve-wallet-input'
import { ellipsify } from '@/features/wallet/util/ellipsify'
import { APP_SCHEME } from '@/lib/app-scheme'
import { COLORS } from '@/lib/look'
import { COINGECKO_API_URI, Label, REFRESH_SVG, widgetStatus } from '@/lib/widget-parts'

export const FOLLOW_WIDGET_NAME = 'FollowWallet'

export function followUri(address: string) {
  return `${APP_SCHEME}://follow/${address}`
}

export function followSetupUri(widgetId: number) {
  return `${APP_SCHEME}://follow-setup?widget=${widgetId}`
}

const DESIGN_WIDTH = 364
const DESIGN_MIN_HEIGHT = 160
const REFRESH_WIDTH = 52
const TOTAL_SIZE = 38
const COINS_HEIGHT = 99

const { bg: BACKGROUND, ink: INK } = COLORS.ink

const EYE_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="12" viewBox="0 0 18 12"><path d="M1.5 6C3.5 2.6 6 1 9 1s5.5 1.6 7.5 5c-2 3.4-4.5 5-7.5 5S3.5 9.4 1.5 6z" fill="none" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/><circle cx="9" cy="6" r="2.5" fill="${INK}"/></svg>`

export interface FollowWidgetProps {
  error?: string | null
  height: number
  isRefreshing?: boolean
  logos: Record<string, string | null>
  snapshot: PortfolioSnapshot | null
  wallet: WalletTarget | null
  widgetId: number
  width: number
}

export function FollowWidget({
  error,
  height,
  isRefreshing,
  logos,
  snapshot,
  wallet,
  widgetId,
  width,
}: FollowWidgetProps) {
  const scale = Math.min(width / DESIGN_WIDTH, height / DESIGN_MIN_HEIGHT)
  const designHeight = height / scale
  const textWidth = width / scale - REFRESH_WIDTH - 22
  const coinScale = Math.min(1.2, (designHeight - 44) / 160)
  const coins = snapshot?.holdings.slice(0, MAX_COINS) ?? []

  return (
    <OverlapWidget
      clickAction="OPEN_URI"
      clickActionData={{ uri: wallet ? followUri(wallet.address) : followSetupUri(widgetId) }}
      style={{
        backgroundColor: BACKGROUND,
        borderRadius: 28 * scale,
        height: 'match_parent',
        overflow: 'hidden',
        width: 'match_parent',
      }}
    >
      <Header name={wallet ? (wallet.label ?? ellipsify(wallet.address, 4)) : null} scale={scale} width={textWidth} />
      {snapshot ? (
        <Total scale={scale} text={formatUsd(snapshot.totalUsd)} width={textWidth} />
      ) : wallet ? (
        <Label
          color={INK}
          font="Anybody-Black"
          maxLines={2}
          scale={scale}
          size={17}
          style={{ marginLeft: 18 * scale, marginTop: 38 * scale, width: textWidth * scale }}
          text={error ?? 'Loading wallet…'}
        />
      ) : (
        <Label
          color={INK}
          font="Anybody-Black"
          scale={scale}
          size={27}
          style={{ marginLeft: 18 * scale, marginTop: 40 * scale }}
          text="Follow a wallet"
        />
      )}
      {snapshot && snapshot.change24hPct !== null ? (
        <Label
          color={INK}
          font="Figtree-ExtraBold"
          scale={scale}
          size={15}
          style={{ marginLeft: 20 * scale, marginTop: 77 * scale }}
          text={formatChangeToday(snapshot.change24hPct)}
        />
      ) : null}
      {wallet ? null : (
        <Label
          color={INK}
          font="Figtree-ExtraBold"
          scale={scale}
          size={15}
          style={{ marginLeft: 20 * scale, marginTop: (designHeight - 34) * scale }}
          text="Tap to pick a wallet"
        />
      )}
      {snapshot ? (
        <FlexWidget
          style={{
            alignItems: 'center',
            flexDirection: 'row',
            height: 32 * scale,
            marginTop: (designHeight - 32) * scale,
            paddingBottom: 3 * scale,
            paddingLeft: 20 * scale,
          }}
        >
          <FlexWidget
            accessibilityLabel="Onchain data by GeckoTerminal via CoinGecko API"
            clickAction="OPEN_URI"
            clickActionData={{ uri: COINGECKO_API_URI }}
            style={{ height: 'match_parent', justifyContent: 'center' }}
          >
            <Label
              color={INK}
              font="Figtree-SemiBold"
              scale={scale}
              size={10}
              text={`${widgetStatus(snapshot.updatedAt, isRefreshing, error)} · GeckoTerminal`}
            />
          </FlexWidget>
          <FlexWidget
            accessibilityLabel="Refresh"
            clickAction="REFRESH"
            style={{ alignItems: 'center', height: 'match_parent', justifyContent: 'center', width: 30 * scale }}
          >
            <SvgWidget style={{ height: 14 * scale, width: 13 * scale }} svg={REFRESH_SVG(INK)} />
          </FlexWidget>
        </FlexWidget>
      ) : null}
      {wallet && !snapshot ? (
        <FlexWidget
          accessibilityLabel="Refresh"
          clickAction="REFRESH"
          style={{
            alignItems: 'center',
            height: 46 * scale,
            justifyContent: 'center',
            marginLeft: width - REFRESH_WIDTH * scale,
            width: REFRESH_WIDTH * scale,
          }}
        >
          <SvgWidget style={{ height: 26 * scale, width: 24 * scale }} svg={REFRESH_SVG(INK)} />
        </FlexWidget>
      ) : null}
      {coins.length > 0 ? (
        <OverlapWidget
          style={{
            height: COINS_HEIGHT * coinScale * scale,
            marginTop: coinsTop(designHeight, COINS_HEIGHT * coinScale) * scale,
            width: 'match_parent',
          }}
        >
          {coins
            .map((holding, index) => (
              <Coin
                holding={holding}
                index={index}
                key={index}
                logo={logos[holding.tokenAddress] ?? null}
                scale={coinScale * scale}
                width={width}
              />
            ))
            .reverse()}
        </OverlapWidget>
      ) : null}
    </OverlapWidget>
  )
}

function coinsTop(designHeight: number, coinsHeight: number) {
  const centered = (designHeight + 104 - coinsHeight) / 2
  return Math.min(centered, designHeight - 22 - coinsHeight)
}

function Header({ name, scale, width }: { name: string | null; scale: number; width: number }) {
  return (
    <FlexWidget
      style={{
        alignItems: 'center',
        flexDirection: 'row',
        height: 20 * scale,
        marginLeft: 19 * scale,
        marginTop: 12 * scale,
      }}
    >
      <SvgWidget style={{ height: 12 * scale, width: 18 * scale }} svg={EYE_SVG} />
      {name ? (
        <Label
          color={INK}
          font="Figtree-ExtraBold"
          scale={scale}
          size={14}
          style={{ marginLeft: 7 * scale, width: (width - 25) * scale }}
          text={name}
        />
      ) : null}
    </FlexWidget>
  )
}

function Total({ scale, text, width }: { scale: number; text: string; width: number }) {
  const size = Math.min(TOTAL_SIZE, width / (text.length * 0.66))

  return (
    <Label
      color={INK}
      font="Anybody-Black"
      scale={scale}
      size={size}
      style={{ marginLeft: 18 * scale, marginTop: (72 - size * 1.03) * scale }}
      text={text}
    />
  )
}
