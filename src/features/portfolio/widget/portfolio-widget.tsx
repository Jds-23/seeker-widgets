'use no memo'
// Widget components must stay plain functions: react-native-android-widget renders them outside React, so
// React Compiler's memoization hooks would throw "Invalid Hook Call".

import { FlexWidget, OverlapWidget, SvgWidget } from 'react-native-android-widget'

import type { PortfolioHolding, PortfolioSnapshot } from '@/features/portfolio/data-access/coingecko-portfolio'
import { formatChangeToday, formatUsd } from '@/features/portfolio/util/format-portfolio'
import { APP_SCHEME, coinUri } from '@/lib/app-scheme'
import { COLORS } from '@/lib/look'
import { COINGECKO_API_URI, Label, REFRESH_SVG, WidgetLogo, widgetStatus } from '@/lib/widget-parts'

export const PORTFOLIO_WIDGET_NAME = 'Portfolio'
export const PORTFOLIO_SCREEN_URI = `${APP_SCHEME}://portfolio`

const DESIGN_WIDTH = 364
const DESIGN_MIN_HEIGHT = 160
const MAX_COUNTED_COINS = 50
const REFRESH_WIDTH = 52
const TOTAL_SIZE = 42
const COIN_CENTERS_Y = [46, 52, 54, 52, 46]
const COINS_HEIGHT = 99
const EMPTY_HEIGHT = 88
const EMPTY_WIDTH = 172
export const MAX_COINS = COIN_CENTERS_Y.length

const { bg: BACKGROUND, ink: INK } = COLORS.wallet
const SHADOW = '#7d5bd0'

const EMPTY_COINS = `<svg xmlns="http://www.w3.org/2000/svg" width="${EMPTY_WIDTH}" height="${EMPTY_HEIGHT}" viewBox="0 0 ${EMPTY_WIDTH} ${EMPTY_HEIGHT}"><g fill="#b598f7" stroke="${SHADOW}" stroke-width="3" stroke-dasharray="7 7"><circle cx="126" cy="44" r="42"/><circle cx="82" cy="44" r="39"/><circle cx="38" cy="44" r="36"/></g></svg>`

export interface PortfolioWidgetProps {
  address: string | null
  error?: string | null
  followLabel?: string | null
  height: number
  isRefreshing?: boolean
  logos: Record<string, string | null>
  snapshot: PortfolioSnapshot | null
  width: number
}

export function PortfolioWidget({
  address,
  error,
  followLabel,
  height,
  isRefreshing,
  logos,
  snapshot,
  width,
}: PortfolioWidgetProps) {
  const scale = Math.min(width / DESIGN_WIDTH, height / DESIGN_MIN_HEIGHT)
  const designHeight = height / scale
  const textWidth = width / scale - REFRESH_WIDTH - 22
  const coinScale = Math.min(1.2, (designHeight - 20) / 160)
  const coins = snapshot?.holdings.slice(0, MAX_COINS) ?? []

  return (
    <OverlapWidget
      clickAction="OPEN_URI"
      clickActionData={{ uri: PORTFOLIO_SCREEN_URI }}
      style={{
        backgroundColor: BACKGROUND,
        borderRadius: 28 * scale,
        height: 'match_parent',
        overflow: 'hidden',
        width: 'match_parent',
      }}
    >
      {snapshot ? (
        <Total scale={scale} text={formatUsd(snapshot.totalUsd)} width={textWidth} />
      ) : address ? (
        <Label
          color={INK}
          font="Anybody-Black"
          maxLines={2}
          scale={scale}
          size={17}
          style={{ marginLeft: 18 * scale, marginTop: 11 * scale, width: textWidth * scale }}
          text={error ?? 'Loading wallet…'}
        />
      ) : (
        <Label
          color={INK}
          font="Anybody-Black"
          scale={scale}
          size={27}
          style={{ marginLeft: 18 * scale, marginTop: 20 * scale }}
          text="Put your wallet here"
        />
      )}
      {snapshot && snapshot.change24hPct !== null ? (
        <Label
          color={INK}
          font="Figtree-ExtraBold"
          scale={scale}
          size={15}
          style={{ marginLeft: 20 * scale, marginTop: 61 * scale }}
          text={formatChangeToday(snapshot.change24hPct)}
        />
      ) : null}
      {address ? null : (
        <Label
          color={INK}
          font="Figtree-ExtraBold"
          scale={scale}
          size={15}
          style={{ marginLeft: 20 * scale, marginTop: (designHeight - 34) * scale }}
          text="Tap to connect"
        />
      )}
      {snapshot || followLabel ? (
        <Label
          color={INK}
          font="Figtree-SemiBold"
          scale={scale}
          size={13}
          style={{
            marginLeft: 20 * scale,
            marginTop: (designHeight - 38) * scale,
            ...(followLabel ? { width: textWidth * scale } : {}),
          }}
          text={
            followLabel ? `Following ${followLabel}` : countText(snapshot?.coinCount ?? snapshot?.holdings.length ?? 0)
          }
        />
      ) : null}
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
      {address && !snapshot ? (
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
      ) : (
        <SvgWidget
          style={{
            height: EMPTY_HEIGHT * coinScale * scale,
            marginLeft: width - EMPTY_WIDTH * coinScale * scale,
            marginTop: coinsTop(designHeight, EMPTY_HEIGHT * coinScale) * scale,
            width: EMPTY_WIDTH * coinScale * scale,
          }}
          svg={EMPTY_COINS}
        />
      )}
    </OverlapWidget>
  )
}

function coinsTop(designHeight: number, coinsHeight: number) {
  const centered = (designHeight + 60 - coinsHeight) / 2
  return Math.min(centered, designHeight - 22 - coinsHeight)
}

function countText(count: number) {
  if (count === 0) {
    return 'No coins yet'
  }
  if (count >= MAX_COUNTED_COINS) {
    return `${MAX_COUNTED_COINS}+ coins`
  }
  return count === 1 ? '1 coin' : `${count} coins`
}

function Total({ scale, text, width }: { scale: number; text: string; width: number }) {
  const size = Math.min(TOTAL_SIZE, width / (text.length * 0.66))

  return (
    <Label
      color={INK}
      font="Anybody-Black"
      scale={scale}
      size={size}
      style={{ marginLeft: 18 * scale, marginTop: (54 - size * 1.03) * scale }}
      text={text}
    />
  )
}

export function Coin({
  holding,
  index,
  logo,
  scale,
  width,
}: {
  holding: PortfolioHolding
  index: number
  logo: string | null
  scale: number
  width: number
}) {
  const radius = 44 - 3 * index

  return (
    <OverlapWidget
      accessibilityLabel={`${holding.symbol}, ${formatUsd(holding.valueUsd)}`}
      clickAction="OPEN_URI"
      clickActionData={{ uri: coinUri(holding.tokenAddress) }}
      style={{
        height: (radius * 2 + 8) * scale,
        marginLeft: width - (36 + index * 42 + radius) * scale,
        marginTop: (COIN_CENTERS_Y[index] - radius - 2) * scale,
        width: (radius * 2 + 5) * scale,
      }}
    >
      <FlexWidget
        style={{
          backgroundColor: SHADOW,
          borderRadius: radius * scale,
          height: radius * 2 * scale,
          marginLeft: 5 * scale,
          marginTop: 8 * scale,
          width: radius * 2 * scale,
        }}
      />
      <FlexWidget
        style={{
          alignItems: 'center',
          backgroundColor: '#ffffff',
          borderRadius: (radius + 2) * scale,
          height: (radius * 2 + 4) * scale,
          justifyContent: 'center',
          width: (radius * 2 + 4) * scale,
        }}
      >
        <WidgetLogo
          colors={{ bg: INK, ink: BACKGROUND }}
          logo={logo}
          radius={radius - 2}
          scale={scale}
          size={radius * 2 - 4}
          symbol={holding.symbol}
        />
      </FlexWidget>
    </OverlapWidget>
  )
}
