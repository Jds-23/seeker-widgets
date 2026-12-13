'use no memo'
// Widget components must stay plain functions: react-native-android-widget renders them outside React, so
// React Compiler's memoization hooks would throw "Invalid Hook Call".

import { FlexWidget, ImageWidget, SvgWidget, TextWidget } from 'react-native-android-widget'
import type { ImageWidgetSource, TextWidgetStyle } from 'react-native-android-widget'

import type { BoardRow } from '@/features/memes/data-access/coingecko-memes'
import type { CachedPage } from '@/features/memes/data-access/meme-store'
import { formatAgeLong, formatCompactUsd } from '@/features/memes/util/format-meme'
import { formatTime } from '@/features/portfolio/util/format-portfolio'

export const LAUNCH_BOARD_WIDGET_NAME = 'LaunchBoard'
const COINGECKO_API_URI = 'https://www.coingecko.com/en/api'

// Sizes below are in the design's units: a board 364 wide (design/widget-brainstorm.html).
// `scale` turns them into dp for the real widget.
const DESIGN_WIDTH = 364
const HEADER_HEIGHT = 46
const BODY_PADDING = 4
const ROW_HEIGHT = 37

const YELLOW = '#FFD400'
const BLACK = '#111111'
const DIVIDER = 'rgba(17, 17, 17, 0.22)'

const ARROW = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="26" viewBox="0 0 24 26"><path d="M12 23V3M3 12l9-9 9 9" fill="none" stroke="${YELLOW}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>`

export interface LaunchBoardWidgetProps {
  board: CachedPage<BoardRow[]> | null
  error?: string | null
  height: number
  isRefreshing?: boolean
  /** Current time, for coin ages. */
  now: number
  width: number
}

export function LaunchBoardWidget({ board, error, height, isRefreshing, now, width }: LaunchBoardWidgetProps) {
  const scale = width / DESIGN_WIDTH
  const rowCount = Math.max(1, Math.floor((height / scale - HEADER_HEIGHT - BODY_PADDING * 2) / ROW_HEIGHT))
  const rows = pickRows(board?.data ?? [], rowCount)

  return (
    <FlexWidget
      style={{
        backgroundColor: YELLOW,
        borderRadius: 28 * scale,
        flexDirection: 'column',
        height: 'match_parent',
        overflow: 'hidden',
        width: 'match_parent',
      }}
    >
      <FlexWidget
        style={{
          alignItems: 'center',
          backgroundColor: BLACK,
          flexDirection: 'row',
          height: HEADER_HEIGHT * scale,
          paddingLeft: 18 * scale,
          width: 'match_parent',
        }}
      >
        <Label color={YELLOW} font="Anybody-Black" scale={scale} size={19} text="Launches" />
        <FlexWidget
          accessibilityLabel="Not safety-checked. Data provided by CoinGecko"
          clickAction="OPEN_URI"
          clickActionData={{ uri: COINGECKO_API_URI }}
          style={{
            alignItems: 'flex-end',
            flex: 1,
            flexDirection: 'column',
            height: 'match_parent',
            justifyContent: 'center',
          }}
        >
          <Label color={YELLOW} font="Figtree-SemiBold" scale={scale} size={10} text="Not safety-checked" />
          <Label
            color={YELLOW}
            font="Figtree-SemiBold"
            scale={scale}
            size={10}
            text={`${statusText(board, isRefreshing, error)} · CoinGecko`}
          />
        </FlexWidget>
        <FlexWidget
          accessibilityLabel="Refresh"
          clickAction="REFRESH"
          style={{ alignItems: 'center', height: 'match_parent', justifyContent: 'center', width: 60 * scale }}
        >
          <SvgWidget style={{ height: 26 * scale, width: 24 * scale }} svg={ARROW} />
        </FlexWidget>
      </FlexWidget>

      {rows.length === 0 ? (
        <FlexWidget
          style={{
            alignItems: 'center',
            flex: 1,
            justifyContent: 'center',
            padding: 14 * scale,
            width: 'match_parent',
          }}
        >
          <Label
            color={BLACK}
            font="Figtree-ExtraBold"
            maxLines={2}
            scale={scale}
            size={14}
            text={board ? 'No launches right now' : (error ?? 'Loading launches…')}
          />
        </FlexWidget>
      ) : (
        <FlexWidget
          style={{
            flex: 1,
            flexDirection: 'column',
            paddingHorizontal: 14 * scale,
            paddingVertical: BODY_PADDING * scale,
            width: 'match_parent',
          }}
        >
          {rows.map((row, index) => (
            <LaunchRow hasDivider={index > 0} key={row.mint} now={now} row={row} scale={scale} />
          ))}
        </FlexWidget>
      )}
    </FlexWidget>
  )
}

function statusText(board: LaunchBoardWidgetProps['board'], isRefreshing?: boolean, error?: string | null) {
  if (isRefreshing) {
    return 'Refreshing…'
  }
  const time = board ? formatTime(board.updatedAt) : ''
  return error ? `Refresh failed ${time}`.trim() : time
}

/** Fills the board with about two graduated coins for each one in progress, newest first. */
function pickRows(rows: BoardRow[], count: number) {
  const graduated = rows.filter((row) => row.graduationPct >= 100)
  const inProgress = rows.filter((row) => row.graduationPct < 100)
  const progressCount = Math.max(Math.floor(count / 3), count - graduated.length)
  const picked = inProgress.slice(0, progressCount)
  return [...picked, ...graduated.slice(0, count - picked.length)].sort((a, b) => b.createdAt - a.createdAt)
}

function LaunchRow({
  hasDivider,
  now,
  row,
  scale,
}: {
  hasDivider: boolean
  now: number
  row: BoardRow
  scale: number
}) {
  return (
    <FlexWidget
      accessibilityLabel={`${row.symbol}, ${
        row.graduationPct >= 100 ? 'graduated' : `${Math.floor(row.graduationPct)}% graduated`
      }`}
      clickAction="OPEN_URI"
      clickActionData={{ uri: `https://www.geckoterminal.com/solana/pools/${row.poolAddress}` }}
      style={{ flex: 1, flexDirection: 'column', width: 'match_parent' }}
    >
      <FlexWidget style={{ backgroundColor: hasDivider ? DIVIDER : YELLOW, height: 1, width: 'match_parent' }} />
      <FlexWidget style={{ alignItems: 'center', flex: 1, flexDirection: 'row', width: 'match_parent' }}>
        <Logo row={row} scale={scale} />
        <FlexWidget style={{ flex: 1, flexDirection: 'column', marginLeft: 10 * scale }}>
          <Label color={BLACK} font="Figtree-ExtraBold" lineHeight={16} scale={scale} size={14} text={row.symbol} />
          <Label
            color={BLACK}
            font="Figtree-SemiBold"
            lineHeight={13}
            scale={scale}
            size={11}
            text={`${formatAgeLong(row.createdAt, now)} old`}
          />
        </FlexWidget>
        <Label
          color={BLACK}
          font="Figtree-SemiBold"
          scale={scale}
          size={13}
          style={{ marginLeft: 8 * scale, marginRight: 22 * scale }}
          text={formatCompactUsd(row.liquidityUsd)}
        />
        {row.graduationPct >= 100 ? (
          <FlexWidget
            style={{
              alignItems: 'center',
              backgroundColor: BLACK,
              borderRadius: 12 * scale,
              height: 24 * scale,
              justifyContent: 'center',
              width: 102 * scale,
            }}
          >
            <Label color={YELLOW} font="Figtree-ExtraBold" scale={scale} size={12} text="Graduated" />
          </FlexWidget>
        ) : (
          <Progress percent={row.graduationPct} scale={scale} />
        )}
      </FlexWidget>
    </FlexWidget>
  )
}

function Logo({ row, scale }: { row: BoardRow; scale: number }) {
  const size = 28 * scale
  if (row.logo) {
    return (
      <ImageWidget
        image={row.logo as ImageWidgetSource}
        imageHeight={size}
        imageWidth={size}
        radius={8 * scale}
        style={{ height: size, width: size }}
      />
    )
  }
  return (
    <FlexWidget
      style={{
        alignItems: 'center',
        backgroundColor: BLACK,
        borderRadius: 8 * scale,
        height: size,
        justifyContent: 'center',
        width: size,
      }}
    >
      <Label
        color={YELLOW}
        font="Anybody-Black"
        scale={scale}
        size={14}
        text={[...row.symbol][0]?.toUpperCase() ?? '?'}
      />
    </FlexWidget>
  )
}

function Progress({ percent, scale }: { percent: number; scale: number }) {
  // The number sits beside the bar, or inside its end once there's no room left.
  const isInside = percent > 62
  const label = (
    <Label
      color={isInside ? YELLOW : BLACK}
      font="Figtree-ExtraBold"
      scale={scale}
      size={12}
      text={`${Math.floor(percent)}%`}
    />
  )

  return (
    <FlexWidget
      style={{
        alignItems: 'center',
        borderColor: BLACK,
        borderRadius: 12 * scale,
        borderWidth: 2 * scale,
        flexDirection: 'row',
        height: 24 * scale,
        justifyContent: 'space-between',
        paddingLeft: 2 * scale,
        paddingRight: 6 * scale,
        width: 102 * scale,
      }}
    >
      <FlexWidget
        style={{
          alignItems: 'center',
          backgroundColor: BLACK,
          borderRadius: 8 * scale,
          flexDirection: 'row',
          height: 16 * scale,
          justifyContent: 'flex-end',
          paddingRight: isInside ? 7 * scale : 0,
          // Never narrower than its own rounded ends.
          width: Math.max(16, (94 * percent) / 100) * scale,
        }}
      >
        {isInside ? label : null}
      </FlexWidget>
      {isInside ? null : label}
    </FlexWidget>
  )
}

function Label({
  color,
  font,
  lineHeight,
  maxLines = 1,
  scale,
  size,
  style,
  text,
}: {
  color: typeof YELLOW | typeof BLACK
  /** File name in assets/fonts. */
  font: 'Anybody-Black' | 'Figtree-ExtraBold' | 'Figtree-SemiBold'
  lineHeight?: number
  maxLines?: number
  scale: number
  size: number
  style?: TextWidgetStyle
  text: string
}) {
  return (
    <TextWidget
      allowFontScaling={false}
      maxLines={maxLines}
      style={{
        color,
        fontFamily: font,
        fontSize: size * scale,
        ...(lineHeight ? { lineHeight: lineHeight * scale } : {}),
        ...style,
      }}
      text={text}
      truncate="END"
    />
  )
}
