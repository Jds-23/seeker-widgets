'use no memo'
// Widget components must stay plain functions: react-native-android-widget renders them outside React, so
// React Compiler's memoization hooks would throw "Invalid Hook Call".

import { FlexWidget, SvgWidget, TextWidget } from 'react-native-android-widget'
import type { HexColor, TextWidgetStyle } from 'react-native-android-widget'

import type { NewsStory, SolanaNews } from '@/features/news/data-access/coingecko-news'
import { formatDate, formatMove, formatStoryTime, shortenHeadline, verdict } from '@/features/news/util/format-news'
import { WRAPPED_SOL_MINT } from '@/features/portfolio/data-access/coingecko-portfolio'
import { formatTime } from '@/features/portfolio/util/format-portfolio'
import { coinUri } from '@/lib/app-scheme'
import type { Snapshot } from '@/lib/snapshot-widget'

export const FRONT_PAGE_WIDGET_NAME = 'FrontPage'
const COINGECKO_API_URI = 'https://www.coingecko.com/en/api'

// Sizes below are in the design's units: a widget 364 wide (design/widget-brainstorm.html).
// `scale` turns them into dp for the real widget.
const DESIGN_WIDTH = 364
/** Shorter than this, the newspaper doesn't fit and the ticker tape is shown instead. */
const MIN_PAPER_HEIGHT = 236
const MIN_TRADE_PILL_HEIGHT = 276

const RED = '#D90D22'
const GREEN = '#08824A'
const PAPER = '#FBFAF6'
const INK = '#141414'
const INK_SOFT = '#55524B'
const LINE_BEFORE = '#AAA69B'
const TAPE_SOFT = '#B5B1A6'
const TAPE_LINE = '#8D897E'
const TAPE_UP = '#5FE39B'
const TAPE_DOWN = '#FF8A93'

// SVGs need an explicit width and height: without them the library fits the drawing into a square.
const SOLANA_LOGO = `<svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 28 28"><defs><linearGradient id="g" gradientUnits="userSpaceOnUse" x1="7" y1="21" x2="21" y2="7"><stop offset="0" stop-color="#9945FF"/><stop offset="1" stop-color="#14F195"/></linearGradient></defs><circle cx="14" cy="14" r="14" fill="#FFFFFF"/><path d="M9.200 7.500H21.500L18.800 10.500H6.500ZM6.500 12.500H18.800L21.500 15.500H9.200ZM9.200 17.500H21.500L18.800 20.500H6.500Z" fill="url(#g)"/></svg>`

// Pin numbers are drawn as lines, because SVG text can't use the widget's fonts.
const DIGITS = [
  'M-2 -2.500L.8 -4.500V4.500',
  'M-2.800 -2.200C-2.500 -5.500 2.800 -5.300 2.800 -2C2.800 .3 -1 2 -2.900 4.200H3',
  'M-2.800 -4.200H2.500L-.3 -1C4 -1.200 3.600 4.500 0 4.500C-1.600 4.500 -2.600 3.700 -3 2.500',
]

export interface FrontPageWidgetProps {
  error?: string | null
  height: number
  isRefreshing?: boolean
  news: Snapshot<SolanaNews> | null
  now: number
  /** Which story the newspaper shows; 0 is the lead. */
  storyIndex?: number
  width: number
}

export function FrontPageWidget({
  error,
  height,
  isRefreshing,
  news,
  now,
  storyIndex = 0,
  width,
}: FrontPageWidgetProps) {
  const scale = width / DESIGN_WIDTH
  const designHeight = height / scale
  const status = isRefreshing
    ? 'Refreshing…'
    : `${error ? 'Refresh failed · ' : ''}${news ? formatTime(news.updatedAt) : ''}`

  if (!news || news.data.stories.length === 0) {
    return (
      <Empty
        message={news ? 'No Solana news in the last 24 hours' : (error ?? 'Printing the first edition…')}
        scale={scale}
      />
    )
  }
  return designHeight < MIN_PAPER_HEIGHT ? (
    <Tape height={designHeight} news={news.data} scale={scale} status={status} />
  ) : (
    <Paper height={designHeight} news={news.data} now={now} scale={scale} status={status} storyIndex={storyIndex} />
  )
}

function Empty({ message, scale }: { message: string; scale: number }) {
  return (
    <FlexWidget
      clickAction="REFRESH"
      style={{
        alignItems: 'center',
        backgroundColor: PAPER,
        borderRadius: 28 * scale,
        height: 'match_parent',
        justifyContent: 'center',
        padding: 16 * scale,
        width: 'match_parent',
      }}
    >
      <Label color={INK} font="Anybody-ExtraCondensedBlack" maxLines={3} scale={scale} size={22} text={message} />
    </FlexWidget>
  )
}

/** Leads with the newest story that has an hour of prices after it, so there's a move to show. */
function leadFirst(stories: NewsStory[]) {
  const lead = stories.find((story) => story.hourPct !== null) ?? stories[0]
  return [lead, ...stories.filter((story) => story !== lead)]
}

function Paper({
  height,
  news,
  now,
  scale,
  status,
  storyIndex,
}: {
  height: number
  news: SolanaNews
  now: number
  scale: number
  status: string
  storyIndex: number
}) {
  const stories = leadFirst(news.stories)
  const position = storyIndex % stories.length
  const story = stories[position]
  const color = story.sincePct >= 0 ? GREEN : RED
  const chartWidth = 200
  // What's left under the banner, headline, source line and rule, minus the chart's label and the footer.
  const chartHeight = Math.max(50, height - 207)
  const chart = storyChart(news.prices, story.postedAt, chartWidth, chartHeight, color)
  const labelWidth = 76
  const labelLeft = Math.min(Math.max(chart.storyX - labelWidth / 2, 0), chartWidth - labelWidth)

  return (
    <FlexWidget
      style={{
        backgroundColor: PAPER,
        borderRadius: 28 * scale,
        flexDirection: 'column',
        height: 'match_parent',
        overflow: 'hidden',
        width: 'match_parent',
      }}
    >
      <FlexWidget
        accessibilityLabel="The Daily SOL. Refresh"
        clickAction="REFRESH"
        style={{
          alignItems: 'center',
          backgroundColor: RED,
          flexDirection: 'row',
          height: 42 * scale,
          paddingLeft: 16 * scale,
          paddingRight: 14 * scale,
          width: 'match_parent',
        }}
      >
        <FlexWidget style={{ flex: 1 }}>
          <Label color="#FFFFFF" font="Anybody-SemiCondensedBlack" scale={scale} size={23} text="The Daily SOL" />
        </FlexWidget>
        <Label
          color="#FFFFFF"
          font="Figtree-ExtraBold"
          scale={scale}
          size={12}
          style={{ marginRight: 8 * scale }}
          text={formatDate(now)}
        />
        <SvgWidget style={{ height: 28 * scale, width: 28 * scale }} svg={SOLANA_LOGO} />
        {stories.length > 1 ? <NextButton position={position + 1} scale={scale} total={stories.length} /> : null}
      </FlexWidget>

      <FlexWidget
        accessibilityLabel={`${story.headline}. ${story.source}. SOL ${formatMove(story.sincePct)} since the story`}
        clickAction="OPEN_URI"
        clickActionData={{ uri: story.url }}
        style={{
          flexDirection: 'column',
          paddingHorizontal: 16 * scale,
          paddingTop: 5 * scale,
          width: 'match_parent',
        }}
      >
        <FlexWidget style={{ height: 79 * scale, justifyContent: 'center', width: 'match_parent' }}>
          <Label
            color={INK}
            font="Anybody-ExtraCondensedBlack"
            lineHeight={25}
            maxLines={3}
            scale={scale}
            size={26}
            text={shortenHeadline(story.headline, 76)}
          />
        </FlexWidget>
        <Label
          color={INK_SOFT}
          font="Figtree-SemiBold"
          lineHeight={16}
          scale={scale}
          size={12}
          text={`${story.source} · ${formatStoryTime(story.postedAt, now)}`}
        />
        <FlexWidget style={{ backgroundColor: INK, height: 2 * scale, marginTop: 5 * scale, width: 'match_parent' }} />
      </FlexWidget>

      <FlexWidget
        accessibilityLabel="Trade SOL"
        clickAction="OPEN_URI"
        clickActionData={{ uri: coinUri(WRAPPED_SOL_MINT) }}
        style={{ flex: 1, flexDirection: 'row', paddingHorizontal: 16 * scale, width: 'match_parent' }}
      >
        <FlexWidget style={{ flex: 1, flexDirection: 'column', height: 'match_parent', justifyContent: 'center' }}>
          <Label
            color={color}
            font="Anybody-CondensedBlack"
            lineHeight={32}
            scale={scale}
            size={31}
            text={formatMove(story.sincePct)}
          />
          <Label color={INK} font="Figtree-SemiBold" scale={scale} size={13} text="since the story" />
          <Label
            color={INK}
            font="Figtree-ExtraBold"
            scale={scale}
            size={15}
            style={{ marginTop: 5 * scale }}
            text={story.hourPct === null ? 'Just in' : verdict(story.sincePct)}
          />
          {height >= MIN_TRADE_PILL_HEIGHT ? (
            <FlexWidget
              style={{
                alignItems: 'center',
                backgroundColor: INK,
                borderRadius: 14 * scale,
                height: 28 * scale,
                justifyContent: 'center',
                marginTop: 6 * scale,
                paddingHorizontal: 11 * scale,
              }}
            >
              <Label color={PAPER} font="Figtree-ExtraBold" scale={scale} size={13} text="Trade SOL ›" />
            </FlexWidget>
          ) : null}
        </FlexWidget>
        <FlexWidget style={{ flexDirection: 'column', paddingTop: 8 * scale, width: chartWidth * scale }}>
          <SvgWidget style={{ height: chartHeight * scale, width: chartWidth * scale }} svg={chart.svg} />
          <FlexWidget style={{ paddingLeft: labelLeft * scale, width: 'match_parent' }}>
            <Label
              color={INK}
              font="Figtree-ExtraBold"
              scale={scale}
              size={11}
              style={{ textAlign: 'center', width: labelWidth * scale }}
              text="Story breaks"
            />
          </FlexWidget>
        </FlexWidget>
      </FlexWidget>

      <Footer color={INK_SOFT} right={status} scale={scale} />
    </FlexWidget>
  )
}

/** The tap area is the banner's full height, so it's easier to hit than the pill it draws. */
function NextButton({ position, scale, total }: { position: number; scale: number; total: number }) {
  return (
    <FlexWidget
      accessibilityLabel={`Next story. Showing ${position} of ${total}`}
      clickAction="NEXT_STORY"
      style={{ height: 'match_parent', justifyContent: 'center', paddingLeft: 8 * scale }}
    >
      <FlexWidget
        style={{
          alignItems: 'center',
          backgroundColor: '#FFFFFF',
          borderRadius: 14 * scale,
          flexDirection: 'row',
          height: 28 * scale,
          paddingHorizontal: 11 * scale,
        }}
      >
        <Label
          color={INK_SOFT}
          font="Figtree-SemiBold"
          scale={scale}
          size={11}
          style={{ marginRight: 5 * scale }}
          text={`${position}/${total}`}
        />
        <Label color={RED} font="Figtree-ExtraBold" scale={scale} size={13} text="Next ›" />
      </FlexWidget>
    </FlexWidget>
  )
}

function Tape({ height, news, scale, status }: { height: number; news: SolanaNews; scale: number; status: string }) {
  const rowHeight = 25
  const minChartHeight = 46
  const rowCount = Math.min(3, Math.max(1, Math.floor((height - minChartHeight - 34) / rowHeight)))
  // Oldest first, so the numbers run left to right along the line.
  const stories = news.stories.slice(0, rowCount).reverse()
  const chartHeight = Math.max(30, height - stories.length * rowHeight - 34)

  return (
    <FlexWidget
      clickAction="REFRESH"
      style={{
        backgroundColor: INK,
        borderRadius: 28 * scale,
        flexDirection: 'column',
        height: 'match_parent',
        overflow: 'hidden',
        paddingTop: 8 * scale,
        width: 'match_parent',
      }}
    >
      <SvgWidget
        style={{ height: chartHeight * scale, width: 364 * scale }}
        svg={tapeChart(news.prices, stories, 364, chartHeight)}
      />
      {stories.map((story, index) => (
        <FlexWidget
          accessibilityLabel={`${story.headline}. ${story.source}`}
          clickAction="OPEN_URI"
          clickActionData={{ uri: story.url }}
          key={story.url}
          style={{
            alignItems: 'center',
            flexDirection: 'row',
            height: rowHeight * scale,
            paddingHorizontal: 16 * scale,
            width: 'match_parent',
          }}
        >
          <SvgWidget
            style={{ height: 18 * scale, width: 18 * scale }}
            svg={`<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 18 18">${pin(9, 9, index)}</svg>`}
          />
          <FlexWidget style={{ flex: 1, marginHorizontal: 8 * scale }}>
            <Label
              color="#FFFFFF"
              font="Figtree-SemiBold"
              scale={scale}
              size={13}
              text={shortenHeadline(story.headline, 38)}
            />
          </FlexWidget>
          <Label
            color={story.hourPct === null ? TAPE_SOFT : story.hourPct >= 0 ? TAPE_UP : TAPE_DOWN}
            font="Figtree-ExtraBold"
            scale={scale}
            size={14}
            text={story.hourPct === null ? 'Just in' : formatMove(story.hourPct)}
          />
        </FlexWidget>
      ))}
      <Footer color={TAPE_SOFT} right={`${status} · SOL, 1 hour after`} scale={scale} />
    </FlexWidget>
  )
}

function Footer({ color, right, scale }: { color: HexColor; right: string; scale: number }) {
  return (
    <FlexWidget
      accessibilityLabel="Data provided by CoinGecko"
      clickAction="OPEN_URI"
      clickActionData={{ uri: COINGECKO_API_URI }}
      style={{
        alignItems: 'center',
        flexDirection: 'row',
        height: 22 * scale,
        justifyContent: 'space-between',
        paddingBottom: 6 * scale,
        paddingHorizontal: 16 * scale,
        width: 'match_parent',
      }}
    >
      <Label color={color} font="Figtree-SemiBold" scale={scale} size={10} text="Data provided by CoinGecko" />
      <Label color={color} font="Figtree-SemiBold" scale={scale} size={10} text={right} />
    </FlexWidget>
  )
}

/** Maps [time, price] points into a box, leaving `inset` on every side for dots and line ends. */
function project(prices: SolanaNews['prices'], width: number, height: number, insetX: number, insetY: number) {
  const values = prices.map(([, price]) => price)
  const low = Math.min(...values)
  const span = Math.max(...values) - low || 1
  const start = prices[0][0]
  const duration = prices[prices.length - 1][0] - start || 1
  return prices.map(([time, price]) => ({
    time,
    x: insetX + ((time - start) / duration) * (width - insetX * 2),
    y: height - insetY - ((price - low) / span) * (height - insetY * 2),
  }))
}

type Point = ReturnType<typeof project>[number]

function linePath(points: Point[]) {
  return `M${points.map(({ x, y }) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}`
}

function nearestIndex(points: Point[], time: number) {
  return points.reduce(
    (best, point, index) => (Math.abs(point.time - time) < Math.abs(points[best].time - time) ? index : best),
    0,
  )
}

/** The 24h line: grey until the story breaks, then coloured by what came next. */
function storyChart(prices: SolanaNews['prices'], storyTime: number, width: number, height: number, color: string) {
  const points = project(prices, width, height, 7, 7)
  const index = nearestIndex(points, storyTime)
  const story = points[index]
  const last = points[points.length - 1]
  const line = 'fill="none" stroke-linejoin="round" stroke-linecap="round"'
  return {
    storyX: story.x,
    svg:
      `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">` +
      `<path d="M${story.x.toFixed(1)} 0V${height - 5}" stroke="${INK}" stroke-width="1.5" stroke-dasharray="3 3"/>` +
      `<path d="${linePath(points.slice(0, index + 1))}" ${line} stroke="${LINE_BEFORE}" stroke-width="3"/>` +
      `<path d="${linePath(points.slice(index))}" ${line} stroke="${color}" stroke-width="3.5"/>` +
      `<circle cx="${story.x.toFixed(1)}" cy="${story.y.toFixed(1)}" r="6" fill="${INK}" stroke="${PAPER}" stroke-width="2"/>` +
      `<circle cx="${last.x.toFixed(1)}" cy="${last.y.toFixed(1)}" r="5" fill="${color}"/></svg>`,
  }
}

function pin(x: number, y: number, index: number) {
  return (
    `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="9" fill="${PAPER}"/>` +
    `<path transform="translate(${x.toFixed(1)} ${y.toFixed(1)})" d="${DIGITS[index]}" fill="none" stroke="${INK}" ` +
    `stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>`
  )
}

function tapeChart(prices: SolanaNews['prices'], stories: NewsStory[], width: number, height: number) {
  const points = project(prices, width, height, 16, 10)
  const pins = stories.map((story, index) => {
    const { x, y } = points[nearestIndex(points, story.postedAt)]
    return pin(x, y, index)
  })
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">` +
    `<path d="${linePath(points)}" fill="none" stroke="${TAPE_LINE}" stroke-width="2.5" stroke-linejoin="round"/>` +
    `${pins.join('')}</svg>`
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
  color: HexColor
  /** File name in assets/fonts. */
  font:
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
