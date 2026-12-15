'use no memo'
// Widget components must stay plain functions: react-native-android-widget renders them outside React, so
// React Compiler's memoization hooks would throw "Invalid Hook Call".

import { FlexWidget, OverlapWidget, SvgWidget } from 'react-native-android-widget'

import type { Winner } from '@/features/memes/data-access/meme-store'
import { formatChange } from '@/features/memes/util/format-meme'
import { coinUri } from '@/lib/app-scheme'
import type { Snapshot } from '@/lib/snapshot-widget'
import { Label, WidgetHeader, WidgetLogo, WidgetMessage } from '@/lib/widget-parts'

export const WINNERS_WIDGET_NAME = 'Winners'

const DESIGN_WIDTH = 364
const MIN_DESIGN_HEIGHT = 160
const HEADER_HEIGHT = 40
const BLOCK_WIDTH = 112
const MIN_BLOCK_HEIGHT = 68
const MAX_EXTRA_HEIGHT = 160
const RING_WIDTH = 5
const LOGO_OVERLAP = 3

const PLACES = [
  { center: 182 / DESIGN_WIDTH, radius: 48 },
  { center: 66 / DESIGN_WIDTH, radius: 37 },
  { center: 298 / DESIGN_WIDTH, radius: 33 },
]

const RED = '#F5402C'
const RAY = '#FF6A4D'
const CREAM = '#FFF0D4'
const MAROON = '#8D1204'
const WHITE = '#FFFFFF'

export interface WinnersWidgetProps {
  error?: string | null
  height: number
  isRefreshing?: boolean
  width: number
  winners: Snapshot<Winner[]> | null
}

export function WinnersWidget({ error, height, isRefreshing, width, winners }: WinnersWidgetProps) {
  const scale = Math.min(width / DESIGN_WIDTH, height / MIN_DESIGN_HEIGHT)
  const designWidth = width / scale
  const designHeight = height / scale
  const coins = winners?.data ?? []

  const room = designHeight - HEADER_HEIGHT - MIN_BLOCK_HEIGHT
  const topLogoHeight = Math.min(PLACES[0].radius * 2, room * 0.8)
  const logoScale = topLogoHeight / (PLACES[0].radius * 2)
  const extraHeight = Math.min(MAX_EXTRA_HEIGHT, ((room - topLogoHeight) * 5) / 6)

  return (
    <OverlapWidget
      style={{
        backgroundColor: RED,
        borderRadius: 28 * scale,
        height: 'match_parent',
        overflow: 'hidden',
        width: 'match_parent',
      }}
    >
      <SvgWidget style={{ height: 'match_parent', width: 'match_parent' }} svg={rays(designWidth, designHeight)} />
      <FlexWidget style={{ flexDirection: 'column', height: 'match_parent', width: 'match_parent' }}>
        <WidgetHeader
          color={WHITE}
          error={error}
          height={HEADER_HEIGHT}
          isRefreshing={isRefreshing}
          scale={scale}
          snapshot={winners}
          source="api"
          title="Today’s winners"
          titleSize={17}
        />
        {coins.length === 0 ? (
          <WidgetMessage
            color={WHITE}
            scale={scale}
            text={winners ? 'No winners today' : (error ?? 'Adding up today’s winners…')}
          />
        ) : null}
      </FlexWidget>
      {coins.slice(0, PLACES.length).map((coin, index) => {
        const blockHeight = MIN_BLOCK_HEIGHT + (extraHeight * coin.change24hPct) / coins[0].change24hPct
        return (
          <PodiumColumn
            blockTop={designHeight - blockHeight}
            coin={coin}
            key={coin.id}
            left={PLACES[index].center * designWidth - BLOCK_WIDTH / 2}
            radius={PLACES[index].radius * logoScale}
            scale={scale}
          />
        )
      })}
    </OverlapWidget>
  )
}

function rays(width: number, height: number) {
  const centerX = width / 2
  const centerY = height * 0.47
  const length = width + height
  const point = (angle: number) =>
    `${(centerX + length * Math.cos(angle)).toFixed(1)} ${(centerY + length * Math.sin(angle)).toFixed(1)}`
  const path = Array.from({ length: 12 }, (_, index) => {
    const angle = (index * Math.PI) / 6
    return `M${centerX} ${centerY}L${point(angle)}L${point(angle + Math.PI / 12)}Z`
  }).join('')
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><path d="${path}" fill="${RAY}"/></svg>`
}

function PodiumColumn({
  blockTop,
  coin,
  left,
  radius,
  scale,
}: {
  blockTop: number
  coin: Winner
  left: number
  radius: number
  scale: number
}) {
  const change = formatChange(coin.change24hPct)
  const ringSize = radius * 2 + RING_WIDTH
  const logoSize = radius * 2 - RING_WIDTH
  const logoHeight = radius * 2 - LOGO_OVERLAP + RING_WIDTH / 2

  return (
    <OverlapWidget
      accessibilityLabel={`${coin.symbol}, 24 hour change ${change}`}
      clickAction="OPEN_URI"
      clickActionData={{ uri: coinUri(coin.id) }}
      style={{
        height: 'match_parent',
        marginLeft: left * scale,
        marginTop: (blockTop - logoHeight) * scale,
        width: BLOCK_WIDTH * scale,
      }}
    >
      <FlexWidget
        style={{
          alignItems: 'center',
          backgroundColor: CREAM,
          borderTopLeftRadius: 10 * scale,
          borderTopRightRadius: 10 * scale,
          flexDirection: 'column',
          height: 'match_parent',
          marginTop: logoHeight * scale,
          width: 'match_parent',
        }}
      >
        <FlexWidget
          style={{
            backgroundColor: WHITE,
            borderTopLeftRadius: 10 * scale,
            borderTopRightRadius: 10 * scale,
            height: 12 * scale,
            width: 'match_parent',
          }}
        />
        <Label
          color={MAROON}
          font="Anybody-SemiCondensedBlack"
          scale={scale}
          size={Math.min(24, 192 / change.length)}
          style={{ marginTop: 5 * scale }}
          text={change}
        />
        <Label
          color={MAROON}
          font="Figtree-ExtraBold"
          scale={scale}
          size={13}
          style={{ marginHorizontal: 6 * scale }}
          text={coin.symbol}
        />
      </FlexWidget>
      <FlexWidget
        style={{
          alignItems: 'center',
          backgroundColor: CREAM,
          borderRadius: (ringSize / 2) * scale,
          height: ringSize * scale,
          justifyContent: 'center',
          marginLeft: ((BLOCK_WIDTH - ringSize) / 2) * scale,
          width: ringSize * scale,
        }}
      >
        <WidgetLogo
          colors={{ bg: MAROON, ink: CREAM }}
          logo={coin.logo}
          radius={logoSize / 2}
          scale={scale}
          size={logoSize}
          symbol={coin.symbol}
        />
      </FlexWidget>
    </OverlapWidget>
  )
}
