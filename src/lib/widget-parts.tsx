'use no memo'
// Widget components must stay plain functions: react-native-android-widget renders them outside React, so
// React Compiler's memoization hooks would throw "Invalid Hook Call".

import { FlexWidget, ImageWidget, SvgWidget, TextWidget } from 'react-native-android-widget'
import type { HexColor, ImageWidgetSource, TextWidgetStyle } from 'react-native-android-widget'

import { formatFreshness, isStaleAt } from '@/features/portfolio/util/format-portfolio'
import type { ColorPair } from '@/lib/look'
import type { Snapshot } from '@/lib/snapshot-widget'

export const COINGECKO_API_URI = 'https://www.coingecko.com/en/api'

const WIDGET_SOURCES = {
  api: { description: 'Data provided by CoinGecko API', label: 'CoinGecko API' },
  onchain: { description: 'Onchain data by GeckoTerminal via CoinGecko API', label: 'GeckoTerminal' },
}

export type WidgetSource = keyof typeof WIDGET_SOURCES

export function REFRESH_SVG(color: HexColor) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="26" viewBox="0 0 24 26"><path d="M20.5 9.5A9 9 0 1 0 21 15" fill="none" stroke="${color}" stroke-width="4" stroke-linecap="round"/><path d="M21.5 3v7h-7" fill="none" stroke="${color}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>`
}

/** "Refreshing…", "12m ago", "As of 14:05", "Refresh failed · 12m ago". Stale (>45 min) data switches to "As of". */
export function widgetStatus(
  updatedAt: number | null,
  isRefreshing?: boolean,
  error?: string | null,
  now: number = Date.now(),
) {
  if (isRefreshing) {
    return 'Refreshing…'
  }
  const time = updatedAt === null ? '' : formatFreshness(updatedAt, now)
  if (error) {
    return time ? `Refresh failed · ${time}` : 'Refresh failed'
  }
  return time
}

/** True when the widget shows data older than 45 min (and is not mid-refresh), so it should look dimmed. */
export function isWidgetStale(updatedAt: number | null, isRefreshing?: boolean, now: number = Date.now()) {
  return !isRefreshing && updatedAt !== null && isStaleAt(updatedAt, now)
}

/** Lower-contrast version of a widget colour: same hue at ~55% alpha ("#RRGGBBAA"). */
export function dimColor(color: HexColor): HexColor {
  const hex = color.slice(1)
  const full = hex.length === 3 ? [...hex].map((c) => c + c).join('') : hex
  return full.length === 6 ? `#${full}8c` : color
}

/** Status text colour: dimmed when the data is stale. */
export function widgetStatusColor(
  color: HexColor,
  updatedAt: number | null,
  isRefreshing?: boolean,
  now: number = Date.now(),
): HexColor {
  return isWidgetStale(updatedAt, isRefreshing, now) ? dimColor(color) : color
}

export function Label({
  color,
  font,
  lineHeight,
  maxLines = 1,
  scale,
  size,
  style,
  text,
}: {
  color: HexColor
  /** File name in assets/fonts. */
  font:
    | 'Anybody-Black'
    | 'Anybody-CondensedBlack'
    | 'Anybody-ExtraCondensedBlack'
    | 'Anybody-SemiCondensedBlack'
    | 'Figtree-ExtraBold'
    | 'Figtree-SemiBold'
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

export function WidgetLogo({
  colors,
  logo,
  radius,
  scale,
  size,
  symbol,
}: {
  colors: ColorPair
  logo: string | null
  radius: number
  scale: number
  size: number
  symbol: string
}) {
  const scaledSize = size * scale
  if (logo) {
    return (
      <ImageWidget
        image={logo as ImageWidgetSource}
        imageHeight={scaledSize}
        imageWidth={scaledSize}
        radius={radius * scale}
        style={{ height: scaledSize, width: scaledSize }}
      />
    )
  }
  return (
    <FlexWidget
      style={{
        alignItems: 'center',
        backgroundColor: colors.bg,
        borderRadius: radius * scale,
        height: scaledSize,
        justifyContent: 'center',
        width: scaledSize,
      }}
    >
      <Label
        color={colors.ink}
        font="Anybody-Black"
        scale={scale}
        size={size / 2}
        text={[...symbol][0]?.toUpperCase() ?? '?'}
      />
    </FlexWidget>
  )
}

export function WidgetHeader({
  backgroundColor,
  color,
  error,
  height,
  isRefreshing,
  note,
  scale,
  snapshot,
  source = 'onchain',
  title,
  titleSize = 19,
}: {
  backgroundColor?: HexColor
  color: HexColor
  error?: string | null
  height: number
  isRefreshing?: boolean
  note?: string
  scale: number
  snapshot: Snapshot<unknown> | null
  source?: WidgetSource
  title: string
  titleSize?: number
}) {
  const { description, label } = WIDGET_SOURCES[source]

  return (
    <FlexWidget
      style={{
        alignItems: 'center',
        flexDirection: 'row',
        height: height * scale,
        paddingLeft: 18 * scale,
        width: 'match_parent',
        ...(backgroundColor ? { backgroundColor } : {}),
      }}
    >
      <Label color={color} font="Anybody-Black" scale={scale} size={titleSize} text={title} />
      <FlexWidget
        accessibilityLabel={`${note ? `${note}. ` : ''}${description}`}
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
        {note ? <Label color={color} font="Figtree-SemiBold" scale={scale} size={10} text={note} /> : null}
        <Label
          color={widgetStatusColor(color, snapshot?.updatedAt ?? null, isRefreshing)}
          font="Figtree-SemiBold"
          maxLines={2}
          scale={scale}
          size={10}
          style={{ textAlign: 'right' }}
          text={`${widgetStatus(snapshot?.updatedAt ?? null, isRefreshing, error)} · ${label}`}
        />
      </FlexWidget>
      <WidgetRefresh color={color} scale={scale} />
    </FlexWidget>
  )
}

export function WidgetRefresh({
  color,
  height,
  scale,
  size = 26,
  width = 60,
}: {
  color: HexColor
  height?: number
  scale: number
  size?: number
  width?: number
}) {
  return (
    <FlexWidget
      accessibilityLabel="Refresh"
      clickAction="REFRESH"
      style={{
        alignItems: 'center',
        height: height ? height * scale : 'match_parent',
        justifyContent: 'center',
        width: width * scale,
      }}
    >
      <SvgWidget style={{ height: size * scale, width: ((size * 24) / 26) * scale }} svg={REFRESH_SVG(color)} />
    </FlexWidget>
  )
}

export function WidgetCredit({
  color,
  error,
  isRefreshing,
  scale,
  snapshot,
  source = 'onchain',
}: {
  color: HexColor
  error?: string | null
  isRefreshing?: boolean
  scale: number
  snapshot: Snapshot<unknown> | null
  source?: WidgetSource
}) {
  const status = widgetStatus(snapshot?.updatedAt ?? null, isRefreshing, error)
  const { description, label } = WIDGET_SOURCES[source]

  return (
    <FlexWidget accessibilityLabel={description} clickAction="OPEN_URI" clickActionData={{ uri: COINGECKO_API_URI }}>
      <Label
        color={widgetStatusColor(color, snapshot?.updatedAt ?? null, isRefreshing)}
        font="Figtree-SemiBold"
        scale={scale}
        size={10}
        text={status ? `${status} · ${label}` : label}
      />
    </FlexWidget>
  )
}

export function WidgetMessage({ color, scale, text }: { color: HexColor; scale: number; text: string }) {
  return (
    <FlexWidget
      style={{
        alignItems: 'center',
        flex: 1,
        justifyContent: 'center',
        padding: 14 * scale,
        width: 'match_parent',
      }}
    >
      <Label color={color} font="Figtree-ExtraBold" maxLines={2} scale={scale} size={14} text={text} />
    </FlexWidget>
  )
}
