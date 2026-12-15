'use no memo'

import { FlexWidget, OverlapWidget, SvgWidget } from 'react-native-android-widget'

import type { AlertPrices, PriceAlert } from '@/features/alerts/data-access/alert-store'
import { formatPrice } from '@/features/memes/util/format-meme'
import { alertUri, APP_SCHEME, coinUri, WALLET_URI, WIDGETS_URI } from '@/lib/app-scheme'
import { coinColors } from '@/lib/look'
import type { Snapshot } from '@/lib/snapshot-widget'
import { Label, WidgetCredit, WidgetLogo, WidgetRefresh } from '@/lib/widget-parts'

export const PRICE_ALERT_WIDGET_NAME = 'PriceAlert'

const DESIGN_WIDTH = 364
const DESIGN_HEIGHT = 180
const PADDING = 18
const TRACK_SHARE = 108 / DESIGN_HEIGHT
const TRACK_START = 44
const TRACK_END = 80
const RING_RADIUS = 32
const LOGO_RADIUS = 28
const FOOTER_HEIGHT = 44
const TITLE_SIZE = 26
const TITLE_CHARACTER_WIDTH = 0.66

const MINT = '#9ff0d0'
const INK = '#06382a'
const HIT = '#d4145a'
const WHITE = '#ffffff'
const ALERTS_URI = `${APP_SCHEME}://alerts`

export interface PriceAlertWidgetProps {
  alerts: PriceAlert[]
  error?: string | null
  hasWallet: boolean
  height: number
  isRefreshing?: boolean
  logos: Record<string, string | null>
  prices: Snapshot<AlertPrices> | null
  width: number
}

function getProgress({ from, target }: PriceAlert, price: number) {
  return Math.max(0, Math.min(1, (price - from) / (target - from)))
}

function getAwayPct(alert: PriceAlert, price: number) {
  return getProgress(alert, price) === 1 ? 0 : Math.abs(alert.target / price - 1) * 100
}

function pickAlert(alerts: PriceAlert[], priceOf: (alert: PriceAlert) => number) {
  return (
    alerts.find(({ hitPrice }) => hitPrice !== undefined) ??
    [...alerts].sort((a, b) => getAwayPct(a, priceOf(a)) - getAwayPct(b, priceOf(b)))[0]
  )
}

export function PriceAlertWidget({
  alerts,
  error,
  hasWallet,
  height,
  isRefreshing,
  logos,
  prices,
  width,
}: PriceAlertWidgetProps) {
  const scale = Math.min(width / DESIGN_WIDTH, height / DESIGN_HEIGHT)
  const designWidth = width / scale
  const designHeight = height / scale
  const trackY = designHeight * TRACK_SHARE
  const priceOf = ({ from, mint }: PriceAlert) => prices?.data[mint] ?? from
  const alert = pickAlert(alerts, priceOf)

  if (!alert) {
    return (
      <OverlapWidget
        accessibilityLabel="Name your price. Tap to pick a coin"
        clickAction="OPEN_URI"
        clickActionData={{ uri: hasWallet ? WALLET_URI : WIDGETS_URI }}
        style={{
          backgroundColor: MINT,
          borderRadius: 28 * scale,
          height: 'match_parent',
          overflow: 'hidden',
          width: 'match_parent',
        }}
      >
        <SvgWidget
          style={{ height: 'match_parent', width: 'match_parent' }}
          svg={emptyTrack(designWidth, designHeight, trackY)}
        />
        <FlexWidget
          style={{
            flexDirection: 'column',
            height: 'match_parent',
            justifyContent: 'space-between',
            paddingBottom: 14 * scale,
            paddingHorizontal: PADDING * scale,
            paddingTop: 16 * scale,
            width: 'match_parent',
          }}
        >
          <Label color={INK} font="Anybody-Black" scale={scale} size={27} text="Name your price" />
          <Label color={INK} font="Figtree-ExtraBold" scale={scale} size={15} text="Tap to pick a coin" />
        </FlexWidget>
      </OverlapWidget>
    )
  }

  const { mint, symbol, target } = alert
  const isHit = alert.hitPrice !== undefined
  const color = isHit ? WHITE : INK
  const price = priceOf(alert)
  const progress = isHit ? 1 : getProgress(alert, price)
  const coinX = TRACK_START + progress * (designWidth - TRACK_START - TRACK_END)
  const title = `${symbol} ${isHit ? 'hit' : 'to'} ${formatPrice(target)}`
  const status = isHit ? 'Tap to trade' : `${getAwayPct(alert, price).toFixed(1)}% to go`
  const more = alerts.length > 1 ? `+${alerts.length - 1} more` : null

  return (
    <OverlapWidget
      accessibilityLabel={`${title}. ${status}`}
      clickAction="OPEN_URI"
      clickActionData={{ uri: isHit ? coinUri(mint) : alertUri(mint) }}
      style={{
        backgroundColor: isHit ? HIT : MINT,
        borderRadius: 28 * scale,
        height: 'match_parent',
        overflow: 'hidden',
        width: 'match_parent',
      }}
    >
      <SvgWidget
        style={{ height: 'match_parent', width: 'match_parent' }}
        svg={track({ color, height: designHeight, width: designWidth, x: coinX, y: trackY })}
      />
      <FlexWidget
        style={{
          flexDirection: 'column',
          height: 'match_parent',
          justifyContent: 'space-between',
          paddingLeft: PADDING * scale,
          paddingTop: 16 * scale,
          width: 'match_parent',
        }}
      >
        <Label
          color={color}
          font="Anybody-SemiCondensedBlack"
          scale={scale}
          size={Math.min(TITLE_SIZE, (designWidth - PADDING * 2) / ([...title].length * TITLE_CHARACTER_WIDTH))}
          style={{ marginRight: PADDING * scale }}
          text={title}
        />
        <FlexWidget
          style={{
            alignItems: 'center',
            flexDirection: 'row',
            height: FOOTER_HEIGHT * scale,
            paddingRight: (isHit ? PADDING : 0) * scale,
            width: 'match_parent',
          }}
        >
          <FlexWidget style={{ flex: 1 }}>
            <Label color={color} font="Figtree-ExtraBold" scale={scale} size={15} text={status} />
          </FlexWidget>
          <FlexWidget style={{ alignItems: 'flex-end', flexDirection: 'column' }}>
            {more ? (
              <FlexWidget
                accessibilityLabel={`${more} price alerts`}
                clickAction="OPEN_URI"
                clickActionData={{ uri: ALERTS_URI }}
              >
                <Label color={color} font="Figtree-SemiBold" scale={scale} size={13} text={more} />
              </FlexWidget>
            ) : null}
            <WidgetCredit
              color={color}
              error={error}
              isRefreshing={isRefreshing}
              scale={scale}
              snapshot={isHit ? null : prices}
            />
          </FlexWidget>
          {isHit ? null : <WidgetRefresh color={color} height={FOOTER_HEIGHT} scale={scale} size={16} width={44} />}
        </FlexWidget>
      </FlexWidget>
      <FlexWidget
        style={{
          alignItems: 'center',
          backgroundColor: WHITE,
          borderRadius: RING_RADIUS * scale,
          height: RING_RADIUS * 2 * scale,
          justifyContent: 'center',
          marginLeft: (coinX - RING_RADIUS) * scale,
          marginTop: (trackY - RING_RADIUS) * scale,
          width: RING_RADIUS * 2 * scale,
        }}
      >
        <WidgetLogo
          colors={coinColors(symbol, mint, false)}
          logo={logos[mint] ?? null}
          radius={LOGO_RADIUS}
          scale={scale}
          size={LOGO_RADIUS * 2}
          symbol={symbol}
        />
      </FlexWidget>
    </OverlapWidget>
  )
}

function drawing(width: number, height: number, body: string) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><g fill="none" stroke-linecap="round" stroke-linejoin="round">${body}</g></svg>`
}

function emptyTrack(width: number, height: number, trackY: number) {
  const y = trackY + 4
  const flagX = width - 42
  return drawing(
    width,
    height,
    `<path d="M24 ${y}H${width - 46}" stroke="${INK}" stroke-width="4" stroke-dasharray="2 11"/><path d="M${flagX} ${y + 12}V${y - 34}l26 10l-26 11" stroke="${INK}" stroke-width="4"/>`,
  )
}

function track({ color, height, width, x, y }: { color: string; height: number; width: number; x: number; y: number }) {
  return drawing(
    width,
    height,
    `<path d="M${x} ${y}H${width - 46}" stroke="${color}" stroke-width="4" stroke-dasharray="2 11"/><path d="M24 ${y}H${x}" stroke="${color}" stroke-width="6"/><path d="M${width - 38} ${y + 14}V${y - 36}l26 10l-26 11" fill="${color}" stroke="${color}" stroke-width="4"/>`,
  )
}
