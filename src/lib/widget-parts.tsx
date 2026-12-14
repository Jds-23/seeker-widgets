'use no memo'
// Widget components must stay plain functions: react-native-android-widget renders them outside React, so
// React Compiler's memoization hooks would throw "Invalid Hook Call".

import { FlexWidget, ImageWidget, SvgWidget, TextWidget } from 'react-native-android-widget'
import type { HexColor, ImageWidgetSource, TextWidgetStyle } from 'react-native-android-widget'

import { formatTime } from '@/features/portfolio/util/format-portfolio'
import type { ColorPair } from '@/lib/look'
import type { Snapshot } from '@/lib/snapshot-widget'

export const COINGECKO_API_URI = 'https://www.coingecko.com/en/api'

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
  title: string
  titleSize?: number
}) {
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
        accessibilityLabel={`${note ? `${note}. ` : ''}Data provided by CoinGecko`}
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
          color={color}
          font="Figtree-SemiBold"
          maxLines={2}
          scale={scale}
          size={10}
          style={{ textAlign: 'right' }}
          text={`${statusText(snapshot, isRefreshing, error)} · CoinGecko`}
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
      <SvgWidget
        style={{ height: size * scale, width: ((size * 24) / 26) * scale }}
        svg={`<svg xmlns="http://www.w3.org/2000/svg" width="24" height="26" viewBox="0 0 24 26"><path d="M12 23V3M3 12l9-9 9 9" fill="none" stroke="${color}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>`}
      />
    </FlexWidget>
  )
}

export function WidgetCredit({
  color,
  error,
  isRefreshing,
  scale,
  snapshot,
}: {
  color: HexColor
  error?: string | null
  isRefreshing?: boolean
  scale: number
  snapshot: Snapshot<unknown> | null
}) {
  const status = statusText(snapshot, isRefreshing, error)

  return (
    <FlexWidget
      accessibilityLabel="Data provided by CoinGecko"
      clickAction="OPEN_URI"
      clickActionData={{ uri: COINGECKO_API_URI }}
    >
      <Label
        color={color}
        font="Figtree-SemiBold"
        scale={scale}
        size={10}
        text={status ? `${status} · CoinGecko` : 'CoinGecko'}
      />
    </FlexWidget>
  )
}

function statusText(snapshot: Snapshot<unknown> | null, isRefreshing?: boolean, error?: string | null) {
  if (isRefreshing) {
    return 'Refreshing…'
  }
  const time = snapshot ? formatTime(snapshot.updatedAt) : ''
  return error ? `Refresh failed ${time}`.trim() : time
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
