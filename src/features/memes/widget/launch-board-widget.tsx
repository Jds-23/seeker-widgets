'use no memo'
// Widget components must stay plain functions: react-native-android-widget renders them outside React, so
// React Compiler's memoization hooks would throw "Invalid Hook Call".

import { FlexWidget } from 'react-native-android-widget'

import type { BoardRow } from '@/features/memes/data-access/coingecko-memes'
import { formatAgeLong, formatCompactUsd } from '@/features/memes/util/format-meme'
import { coinUri } from '@/lib/app-scheme'
import type { Snapshot } from '@/lib/snapshot-widget'
import { Label, WidgetHeader, WidgetLogo, WidgetMessage } from '@/lib/widget-parts'

export const LAUNCH_BOARD_WIDGET_NAME = 'LaunchBoard'

// Sizes below are in the design's units: a board 364 wide (design/widget-brainstorm.html).
// `scale` turns them into dp for the real widget.
const DESIGN_WIDTH = 364
const HEADER_HEIGHT = 46
const BODY_PADDING = 4
const ROW_HEIGHT = 37

const YELLOW = '#FFD400'
const BLACK = '#111111'
const DIVIDER = 'rgba(17, 17, 17, 0.22)'

export interface LaunchBoardWidgetProps {
  board: Snapshot<BoardRow[]> | null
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
      <WidgetHeader
        backgroundColor={BLACK}
        color={YELLOW}
        error={error}
        height={HEADER_HEIGHT}
        isRefreshing={isRefreshing}
        note="Not safety-checked"
        scale={scale}
        snapshot={board}
        title="Launches"
      />

      {rows.length === 0 ? (
        <WidgetMessage
          color={BLACK}
          scale={scale}
          text={board ? 'No launches right now' : (error ?? 'Loading launches…')}
        />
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
      clickActionData={{ uri: coinUri(row.mint) }}
      style={{ flex: 1, flexDirection: 'column', width: 'match_parent' }}
    >
      <FlexWidget style={{ backgroundColor: hasDivider ? DIVIDER : YELLOW, height: 1, width: 'match_parent' }} />
      <FlexWidget style={{ alignItems: 'center', flex: 1, flexDirection: 'row', width: 'match_parent' }}>
        <WidgetLogo
          colors={{ bg: BLACK, ink: YELLOW }}
          logo={row.logo}
          radius={8}
          scale={scale}
          size={28}
          symbol={row.symbol}
        />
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
