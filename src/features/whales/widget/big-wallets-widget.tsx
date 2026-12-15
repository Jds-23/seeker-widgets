'use no memo'
// Widget components must stay plain functions: react-native-android-widget renders them outside React, so
// React Compiler's memoization hooks would throw "Invalid Hook Call".

import { FlexWidget, OverlapWidget, SvgWidget } from 'react-native-android-widget'

import { formatCompactUsd } from '@/features/memes/util/format-meme'
import { formatTime } from '@/features/portfolio/util/format-portfolio'
import type { BigWalletCoin } from '@/features/whales/data-access/whale-store'
import { coinUri } from '@/lib/app-scheme'
import { coinColors } from '@/lib/look'
import type { Snapshot } from '@/lib/snapshot-widget'
import { Label, WidgetHeader, WidgetLogo, WidgetMessage } from '@/lib/widget-parts'

export const BIG_WALLETS_WIDGET_NAME = 'BigWallets'

const HOUR_MS = 60 * 60 * 1000
const DESIGN_WIDTH = 364
const MIN_DESIGN_HEIGHT = 160
const MIN_TIME_HEIGHT = 230
const HEADER_HEIGHT = 46
const AIR_HEIGHT = 18
const TEXT_HEIGHT = 52
const TIME_HEIGHT = 16
const MAX_RADIUS = 46
const MIN_RADIUS_SHARE = 26 / 46
const RING_WIDTH = 5
const WAVE_LENGTH = 122

const BLUE = '#0B46C4'
const MID_BLUE = '#0836A0'
const DEEP_BLUE = '#06277A'
const AIR = '#6EA0FF'
const RING = '#8FB6FF'
const PALE = '#CFE0FF'
const WHITE = '#FFFFFF'

export interface BigWalletsWidgetProps {
  bigWallets: Snapshot<BigWalletCoin[]> | null
  error?: string | null
  height: number
  isRefreshing?: boolean
  width: number
}

interface Bubble {
  centerX: number
  centerY: number
  coin: BigWalletCoin
  radius: number
}

export function BigWalletsWidget({ bigWallets, error, height, isRefreshing, width }: BigWalletsWidgetProps) {
  const scale = Math.min(width / DESIGN_WIDTH, height / MIN_DESIGN_HEIGHT)
  const designWidth = width / scale
  const designHeight = height / scale
  const showTime = designHeight >= MIN_TIME_HEIGHT
  const coins = bigWallets?.data ?? []
  const columnWidth = designWidth / Math.max(1, coins.length)
  const bubbles = layoutBubbles(coins, bigWallets?.updatedAt ?? 0, columnWidth, designHeight, showTime)

  return (
    <OverlapWidget
      style={{
        backgroundColor: BLUE,
        borderRadius: 28 * scale,
        height: 'match_parent',
        overflow: 'hidden',
        width: 'match_parent',
      }}
    >
      <SvgWidget
        style={{ height: 'match_parent', width: 'match_parent' }}
        svg={sea(designWidth, designHeight, showTime ? bubbles : [])}
      />
      <FlexWidget style={{ flexDirection: 'column', height: 'match_parent', width: 'match_parent' }}>
        <WidgetHeader
          color={WHITE}
          error={error}
          height={HEADER_HEIGHT}
          isRefreshing={isRefreshing}
          note="Last hour"
          scale={scale}
          snapshot={bigWallets}
          title="Big wallets bought"
          titleSize={17}
        />
        {coins.length === 0 ? (
          <WidgetMessage
            color={WHITE}
            scale={scale}
            text={bigWallets ? 'No big buys this hour' : (error ?? 'Looking for big buys…')}
          />
        ) : null}
      </FlexWidget>
      {bubbles.map((bubble) => (
        <BubbleColumn bubble={bubble} key={bubble.coin.mint} scale={scale} showTime={showTime} width={columnWidth} />
      ))}
    </OverlapWidget>
  )
}

function layoutBubbles(
  coins: BigWalletCoin[],
  updatedAt: number,
  columnWidth: number,
  height: number,
  showTime: boolean,
): Bubble[] {
  const top = HEADER_HEIGHT + (showTime ? AIR_HEIGHT : 0)
  const room = height - top - TEXT_HEIGHT - (showTime ? TIME_HEIGHT : 0)
  const maxRadius = Math.min(MAX_RADIUS, room / 2)
  const drop = room - maxRadius * 2
  const mostBought = Math.max(...coins.map(({ boughtUsd }) => boughtUsd))

  return coins.map((coin, index) => {
    const age = Math.min(1, Math.max(0, (updatedAt - coin.lastBuyAt) / HOUR_MS))
    return {
      centerX: (index + 0.5) * columnWidth,
      centerY: top + maxRadius + age * drop,
      coin,
      radius: maxRadius * Math.max(MIN_RADIUS_SHARE, Math.sqrt(coin.boughtUsd / mostBought)),
    }
  })
}

function wave(width: number, height: number, top: number) {
  const half = WAVE_LENGTH / 2
  const crests = Array.from({ length: Math.ceil(width / half) }, (_, index) => `T${(index + 1) * half} ${top}`)
  return `M0 ${top}Q${half / 2} ${top - 10} ${crests[0].slice(1)}${crests.slice(1).join('')}V${height}H0Z`
}

function sea(width: number, height: number, bubbles: Bubble[]) {
  const air = bubbles
    .map(
      ({ centerX, centerY, radius }) =>
        `<circle cx="${centerX - radius * 0.7}" cy="${centerY - radius - 3}" r="5" fill="${AIR}"/><circle cx="${centerX - radius * 0.35}" cy="${centerY - radius - 11}" r="3" fill="${AIR}"/>`,
    )
    .join('')
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><path d="${wave(width, height, HEADER_HEIGHT)}" fill="${MID_BLUE}"/><path d="${wave(width, height, height * 0.69)}" fill="${DEEP_BLUE}"/>${air}</svg>`
}

function BubbleColumn({
  bubble: { centerX, centerY, coin, radius },
  scale,
  showTime,
  width,
}: {
  bubble: Bubble
  scale: number
  showTime: boolean
  width: number
}) {
  const bought = formatCompactUsd(coin.boughtUsd)
  const lastBuy = formatTime(coin.lastBuyAt)
  const logoSize = (radius - RING_WIDTH) * 2

  return (
    <FlexWidget
      accessibilityLabel={`${coin.symbol}, big wallets bought ${bought}, last buy at ${lastBuy}`}
      clickAction="OPEN_URI"
      clickActionData={{ uri: `${coinUri(coin.mint)}?from=whale` }}
      style={{
        alignItems: 'center',
        flexDirection: 'column',
        height: 'match_parent',
        marginLeft: (centerX - width / 2) * scale,
        marginTop: HEADER_HEIGHT * scale,
        paddingTop: (centerY - radius - HEADER_HEIGHT) * scale,
        width: width * scale,
      }}
    >
      <FlexWidget
        style={{
          alignItems: 'center',
          backgroundColor: RING,
          borderRadius: radius * scale,
          height: radius * 2 * scale,
          justifyContent: 'center',
          width: radius * 2 * scale,
        }}
      >
        <WidgetLogo
          colors={coinColors(coin.symbol, coin.mint, coin.isYoung)}
          logo={coin.logo}
          radius={logoSize / 2}
          scale={scale}
          size={logoSize}
          symbol={coin.symbol}
        />
      </FlexWidget>
      <Label color={WHITE} font="Anybody-SemiCondensedBlack" scale={scale} size={21} text={bought} />
      <Label
        color={WHITE}
        font="Figtree-ExtraBold"
        scale={scale}
        size={12}
        style={{ marginHorizontal: 6 * scale }}
        text={coin.symbol}
      />
      {showTime ? <Label color={PALE} font="Figtree-SemiBold" scale={scale} size={12} text={lastBuy} /> : null}
    </FlexWidget>
  )
}
