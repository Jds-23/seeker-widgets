'use no memo'
// Widget components must stay plain functions: react-native-android-widget renders them outside React, so
// React Compiler's memoization hooks would throw "Invalid Hook Call".

import { FlexWidget, TextWidget } from 'react-native-android-widget'
import type { ColorProp } from 'react-native-android-widget'

import type { PortfolioSnapshot } from '@/features/portfolio/data-access/coingecko-portfolio'
import { formatPct, formatSignedUsd, formatTime, formatUsd } from '@/features/portfolio/util/format-portfolio'
import { ellipsify } from '@/features/wallet/util/ellipsify'
import { APP_SCHEME, coinUri } from '@/lib/app-scheme'

export const PORTFOLIO_WIDGET_NAME = 'Portfolio'
export const PORTFOLIO_SCREEN_URI = `${APP_SCHEME}://portfolio`
const COINGECKO_API_URI = 'https://www.coingecko.com/en/api'

type Theme = 'light' | 'dark'

const palette: Record<Theme, { bg: ColorProp; fg: ColorProp; muted: ColorProp; card: ColorProp }> = {
  dark: { bg: '#111827', card: '#1F2937', fg: '#F9FAFB', muted: '#9CA3AF' },
  light: { bg: '#FFFFFF', card: '#F3F4F6', fg: '#111827', muted: '#6B7280' },
}
const GREEN: ColorProp = '#16A34A'
const RED: ColorProp = '#DC2626'
const ACCENT: ColorProp = '#9945FF'

function signColor(value: number | null, theme: Theme): ColorProp {
  if (value === null || value === 0) {
    return palette[theme].muted
  }
  return value > 0 ? GREEN : RED
}

export interface PortfolioWidgetProps {
  address: string | null
  error?: string | null
  isRefreshing?: boolean
  snapshot: PortfolioSnapshot | null
  theme: Theme
}

export function PortfolioWidget({ address, error, isRefreshing, snapshot, theme }: PortfolioWidgetProps) {
  const colors = palette[theme]

  return (
    <FlexWidget
      clickAction="OPEN_URI"
      clickActionData={{ uri: PORTFOLIO_SCREEN_URI }}
      style={{
        backgroundColor: colors.bg,
        borderRadius: 20,
        flexDirection: 'column',
        height: 'match_parent',
        padding: 14,
        width: 'match_parent',
      }}
    >
      <FlexWidget
        style={{ alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between', width: 'match_parent' }}
      >
        <TextWidget
          style={{ color: ACCENT, fontSize: 13, fontWeight: '700' }}
          text={address ? `◎ Portfolio · ${ellipsify(address, 4)}` : '◎ Portfolio'}
        />
        {address ? (
          <TextWidget
            clickAction="REFRESH"
            style={{ color: colors.muted, fontSize: 16, paddingHorizontal: 6 }}
            text={isRefreshing ? '…' : '⟳'}
          />
        ) : null}
      </FlexWidget>

      {!address ? (
        <FlexWidget style={{ flex: 1, justifyContent: 'center', width: 'match_parent' }}>
          <TextWidget style={{ color: colors.fg, fontSize: 15 }} text="Tap to choose a wallet to track" />
        </FlexWidget>
      ) : !snapshot ? (
        <FlexWidget style={{ flex: 1, justifyContent: 'center', width: 'match_parent' }}>
          <TextWidget
            maxLines={2}
            style={{ color: error ? RED : colors.muted, fontSize: 14 }}
            text={error ?? 'Loading portfolio…'}
          />
        </FlexWidget>
      ) : (
        <PortfolioWidgetBody error={error} snapshot={snapshot} theme={theme} />
      )}
    </FlexWidget>
  )
}

function PortfolioWidgetBody({
  error,
  snapshot,
  theme,
}: {
  error?: string | null
  snapshot: PortfolioSnapshot
  theme: Theme
}) {
  const colors = palette[theme]

  return (
    <FlexWidget style={{ flex: 1, flexDirection: 'column', width: 'match_parent' }}>
      <FlexWidget style={{ alignItems: 'flex-end', flexDirection: 'row', flexGap: 8, marginTop: 4 }}>
        <TextWidget style={{ color: colors.fg, fontSize: 26, fontWeight: '700' }} text={formatUsd(snapshot.totalUsd)} />
        <TextWidget
          style={{ color: signColor(snapshot.change24hUsd, theme), fontSize: 13, fontWeight: '600', marginBottom: 4 }}
          text={`${formatPct(snapshot.change24hPct)} 24h`}
        />
      </FlexWidget>

      <FlexWidget style={{ flexDirection: 'row', flexGap: 12, marginTop: 2 }}>
        <TextWidget
          style={{ color: signColor(snapshot.realizedPnlUsd, theme), fontSize: 12 }}
          text={`Realized ${formatSignedUsd(snapshot.realizedPnlUsd)}`}
        />
        <TextWidget
          style={{ color: signColor(snapshot.unrealizedPnlUsd, theme), fontSize: 12 }}
          text={`Unrealized ${formatSignedUsd(snapshot.unrealizedPnlUsd)}`}
        />
      </FlexWidget>

      <FlexWidget
        style={{
          backgroundColor: colors.card,
          borderRadius: 12,
          flex: 1,
          flexDirection: 'column',
          justifyContent: 'space-evenly',
          marginTop: 8,
          paddingHorizontal: 10,
          width: 'match_parent',
        }}
      >
        {snapshot.top.length === 0 ? (
          <TextWidget style={{ color: colors.muted, fontSize: 12 }} text="No priced holdings" />
        ) : (
          snapshot.top.map((holding) => (
            <FlexWidget
              accessibilityLabel={`${holding.symbol}, ${formatUsd(holding.valueUsd)}, ${formatPct(holding.change24hPct)} in 24 hours`}
              clickAction="OPEN_URI"
              clickActionData={{ uri: coinUri(holding.tokenAddress) }}
              key={holding.tokenAddress}
              style={{
                alignItems: 'center',
                flex: 1,
                flexDirection: 'row',
                justifyContent: 'space-between',
                width: 'match_parent',
              }}
            >
              <TextWidget
                maxLines={1}
                style={{ color: colors.fg, fontSize: 12, fontWeight: '600' }}
                text={holding.symbol}
              />
              <TextWidget style={{ color: colors.fg, fontSize: 12 }} text={`${formatUsd(holding.valueUsd)}  `} />
              <TextWidget
                style={{ color: signColor(holding.change24hPct, theme), fontSize: 12 }}
                text={formatPct(holding.change24hPct)}
              />
            </FlexWidget>
          ))
        )}
      </FlexWidget>

      <FlexWidget style={{ flexDirection: 'row', flexGap: 6, marginTop: 6, width: 'match_parent' }}>
        <FlexWidget style={{ flex: 1 }}>
          <TextWidget
            maxLines={1}
            style={{ color: error ? RED : colors.muted, fontSize: 10 }}
            text={`${error ? 'Failed · from' : 'Updated'} ${formatTime(snapshot.updatedAt)}`}
            truncate="END"
          />
        </FlexWidget>
        <TextWidget
          clickAction="OPEN_URI"
          clickActionData={{ uri: COINGECKO_API_URI }}
          style={{ color: colors.muted, fontSize: 10 }}
          text="Data provided by CoinGecko"
        />
      </FlexWidget>
    </FlexWidget>
  )
}
