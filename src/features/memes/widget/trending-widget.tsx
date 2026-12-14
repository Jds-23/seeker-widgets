'use no memo'
// Widget components must stay plain functions: react-native-android-widget renders them outside React, so
// React Compiler's memoization hooks would throw "Invalid Hook Call".

import { FlexWidget, OverlapWidget } from 'react-native-android-widget'

import type { TrendingTile } from '@/features/memes/data-access/meme-store'
import { formatChange } from '@/features/memes/util/format-meme'
import { coinUri } from '@/lib/app-scheme'
import { coinColors } from '@/lib/look'
import type { Snapshot } from '@/lib/snapshot-widget'
import { Label, WidgetHeader, WidgetLogo, WidgetMessage } from '@/lib/widget-parts'

export const TRENDING_WIDGET_NAME = 'Trending'

const DESIGN_WIDTH = 364
const MIN_DESIGN_HEIGHT = 160
const MIN_TWO_ROW_HEIGHT = 214
const HEADER_HEIGHT = 46

const BLACK = '#141414'
const WHITE = '#FFFFFF'

export interface TrendingWidgetProps {
  error?: string | null
  height: number
  isRefreshing?: boolean
  trending: Snapshot<TrendingTile[]> | null
  width: number
}

export function TrendingWidget({ error, height, isRefreshing, trending, width }: TrendingWidgetProps) {
  const scale = Math.min(width / DESIGN_WIDTH, height / MIN_DESIGN_HEIGHT)
  const designHeight = height / scale
  const coins = trending?.data ?? []
  const rows = [coins.slice(0, 2), designHeight >= MIN_TWO_ROW_HEIGHT ? coins.slice(2, 4) : []].filter(
    (row) => row.length > 0,
  )

  return (
    <FlexWidget
      style={{
        backgroundColor: BLACK,
        borderRadius: 28 * scale,
        flexDirection: 'column',
        height: 'match_parent',
        overflow: 'hidden',
        width: 'match_parent',
      }}
    >
      <WidgetHeader
        color={WHITE}
        error={error}
        height={HEADER_HEIGHT}
        isRefreshing={isRefreshing}
        scale={scale}
        snapshot={trending}
        title="Trending"
      />
      {rows.length === 0 ? (
        <WidgetMessage
          color={WHITE}
          scale={scale}
          text={trending ? 'No trending coins right now' : (error ?? 'Loading trending coins…')}
        />
      ) : (
        rows.map((row) => (
          <FlexWidget key={row[0].mint} style={{ flex: 1, flexDirection: 'row', height: 0, width: 'match_parent' }}>
            {row.map((coin) => (
              <FlexWidget key={coin.mint} style={{ flex: 1, height: 'match_parent', width: 0 }}>
                <CoinTile
                  coin={coin}
                  height={(designHeight - HEADER_HEIGHT) / rows.length}
                  scale={scale}
                  width={width / scale / row.length}
                />
              </FlexWidget>
            ))}
          </FlexWidget>
        ))
      )}
    </FlexWidget>
  )
}

function CoinTile({
  coin,
  height,
  scale,
  width,
}: {
  coin: TrendingTile
  height: number
  scale: number
  width: number
}) {
  const { bg, ink } = coinColors(coin.symbol, coin.mint, coin.isYoung)
  const radius = Math.min(48, Math.max(20, height * 0.27))
  const change = formatChange(coin.change24hPct)

  return (
    <OverlapWidget
      accessibilityLabel={`${coin.symbol}, 24 hour change ${change}`}
      clickAction="OPEN_URI"
      clickActionData={{ uri: coinUri(coin.mint) }}
      style={{ backgroundColor: bg, height: 'match_parent', width: 'match_parent' }}
    >
      <FlexWidget
        style={{ marginLeft: (width - 16 - radius * 2) * scale, marginTop: Math.min(16, height * 0.085) * scale }}
      >
        <WidgetLogo
          colors={{ bg: ink, ink: bg }}
          logo={coin.logo}
          radius={radius}
          scale={scale}
          size={radius * 2}
          symbol={coin.symbol}
        />
      </FlexWidget>
      <FlexWidget
        style={{
          flexDirection: 'column',
          height: 'match_parent',
          justifyContent: 'flex-end',
          paddingBottom: 11 * scale,
          paddingHorizontal: 16 * scale,
          width: 'match_parent',
        }}
      >
        <Label
          color={ink}
          font="Anybody-SemiCondensedBlack"
          scale={scale}
          size={Math.min(25, 175 / change.length)}
          text={change}
        />
        <Label color={ink} font="Figtree-ExtraBold" scale={scale} size={13} text={coin.symbol} />
      </FlexWidget>
    </OverlapWidget>
  )
}
