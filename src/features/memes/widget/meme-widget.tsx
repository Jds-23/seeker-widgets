'use no memo'
// Widget components must stay plain functions: react-native-android-widget renders them outside React, so
// React Compiler's memoization hooks would throw "Invalid Hook Call".

import { FlexWidget, ListWidget, TextWidget } from 'react-native-android-widget'
import type { ColorProp } from 'react-native-android-widget'

import type { LaunchRow, MemePages, MoverRow, TrendingRow } from '@/features/memes/data-access/coingecko-memes'
import { STACK_PAGES, type CachedPage, type StackPage } from '@/features/memes/data-access/meme-store'
import { formatAge, formatCompactUsd, formatPrice } from '@/features/memes/util/format-meme'
import type { PortfolioSnapshot } from '@/features/portfolio/data-access/coingecko-portfolio'
import { formatPct, formatSignedUsd, formatTime, formatUsd } from '@/features/portfolio/util/format-portfolio'
import { APP_SCHEME } from '@/lib/app-scheme'

export const MEME_WIDGET_NAME = 'MemeStack'
const PORTFOLIO_SCREEN_URI = `${APP_SCHEME}://portfolio`
const COINGECKO_API_URI = 'https://www.coingecko.com/en/api'

type Theme = 'light' | 'dark'

const palette: Record<
  Theme,
  { bg: ColorProp; card: ColorProp; down: ColorProp; fg: ColorProp; muted: ColorProp; up: ColorProp }
> = {
  dark: { bg: '#111827', card: '#1F2937', down: '#F87171', fg: '#F9FAFB', muted: '#9CA3AF', up: '#4ADE80' },
  light: { bg: '#FFFFFF', card: '#F3F4F6', down: '#DC2626', fg: '#111827', muted: '#6B7280', up: '#15803D' },
}
const ACCENT: ColorProp = '#9945FF'
const ON_ACCENT: ColorProp = '#FFFFFF'

const PAGE_LABELS: Record<StackPage, string> = {
  movers: 'Movers',
  new: 'New',
  portfolio: 'Wallet',
  trending: 'Trending',
}

export type MemeWidgetContent =
  | { [Page in keyof MemePages]: { cached: CachedPage<MemePages[Page]> | null; page: Page } }[keyof MemePages]
  | { cached: CachedPage<PortfolioSnapshot> | null; hasAddress: boolean; page: 'portfolio' }

export interface MemeWidgetProps {
  content: MemeWidgetContent
  error?: string | null
  isRefreshing?: boolean
  theme: Theme
}

function changeColor(value: number | null, theme: Theme) {
  if (value === null || value === 0) {
    return palette[theme].muted
  }
  return value > 0 ? palette[theme].up : palette[theme].down
}

export function MemeWidget({ content, error, isRefreshing, theme }: MemeWidgetProps) {
  const colors = palette[theme]

  return (
    <FlexWidget
      style={{
        backgroundColor: colors.bg,
        borderRadius: 20,
        flexDirection: 'column',
        height: 'match_parent',
        padding: 12,
        width: 'match_parent',
      }}
    >
      <FlexWidget style={{ alignItems: 'center', flexDirection: 'row', flexGap: 4, width: 'match_parent' }}>
        {STACK_PAGES.map((page) => (
          <Tab isActive={page === content.page} key={page} page={page} theme={theme} />
        ))}
        <FlexWidget
          accessibilityLabel="Refresh"
          clickAction="REFRESH"
          style={{ alignItems: 'center', height: 36, justifyContent: 'center', width: 32 }}
        >
          <TextWidget style={{ color: colors.muted, fontSize: 16 }} text={isRefreshing ? '…' : '⟳'} />
        </FlexWidget>
      </FlexWidget>

      <FlexWidget style={{ flex: 1, marginTop: 8, width: 'match_parent' }}>
        {renderBody(content, theme, error)}
      </FlexWidget>

      <FlexWidget
        style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 6, width: 'match_parent' }}
      >
        <TextWidget
          maxLines={1}
          style={{ color: error ? colors.down : colors.muted, fontSize: 10 }}
          text={
            content.cached
              ? `${error ? 'Refresh failed · from' : 'Updated'} ${formatTime(content.cached.updatedAt)}`
              : ' '
          }
        />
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

function Tab({ isActive, page, theme }: { isActive: boolean; page: StackPage; theme: Theme }) {
  const colors = palette[theme]
  return (
    <FlexWidget
      accessibilityLabel={`${PAGE_LABELS[page]}${isActive ? ', selected' : ''}`}
      clickAction="SHOW_PAGE"
      clickActionData={{ page }}
      style={{
        alignItems: 'center',
        backgroundColor: isActive ? ACCENT : colors.card,
        borderRadius: 18,
        flex: 1,
        height: 36,
        justifyContent: 'center',
      }}
    >
      <TextWidget
        maxLines={1}
        style={{ color: isActive ? ON_ACCENT : colors.fg, fontSize: 12, fontWeight: '600' }}
        text={PAGE_LABELS[page]}
      />
    </FlexWidget>
  )
}

function renderBody(content: MemeWidgetContent, theme: Theme, error?: string | null) {
  if (content.page === 'portfolio' && !content.hasAddress) {
    return <Message text="Tap to choose a wallet to track" theme={theme} uri={PORTFOLIO_SCREEN_URI} />
  }
  if (!content.cached) {
    return <Message isError={Boolean(error)} text={error ?? 'Loading…'} theme={theme} />
  }

  const items = renderItems(content, theme)
  return items.length === 0 ? (
    <Message text="Nothing passes the filters right now" theme={theme} />
  ) : (
    <ListWidget>{items}</ListWidget>
  )
}

function renderItems(content: MemeWidgetContent, theme: Theme) {
  switch (content.page) {
    case 'trending':
      return (content.cached?.data ?? []).map((row) => trendingItem(row, theme))
    case 'new': {
      const { fresh = [], graduating = [] } = content.cached?.data ?? {}
      const now = Date.now()
      return [
        ...section('Just launched · not safety-checked', fresh, theme, (row) => launchItem(row, now, theme)),
        ...section('Close to graduating', graduating, theme, (row) => launchItem(row, now, theme)),
      ]
    }
    case 'movers': {
      const { gainers = [], losers = [] } = content.cached?.data ?? {}
      return [
        ...section('Top gainers · 24h', gainers, theme, (row) => moverItem(row, theme)),
        ...section('Top losers · 24h', losers, theme, (row) => moverItem(row, theme)),
      ]
    }
    case 'portfolio':
      return content.cached ? portfolioItems(content.cached.data, theme) : []
  }
}

function section<Row>(title: string, rows: Row[], theme: Theme, renderRow: (row: Row) => React.JSX.Element) {
  if (rows.length === 0) {
    return []
  }
  return [
    <FlexWidget key={title} style={{ paddingHorizontal: 4, paddingVertical: 6, width: 'match_parent' }}>
      <TextWidget style={{ color: palette[theme].muted, fontSize: 11, fontWeight: '600' }} text={title} />
    </FlexWidget>,
    ...rows.map(renderRow),
  ]
}

function trendingItem(row: TrendingRow, theme: Theme) {
  return (
    <Row
      detail={`Vol ${formatCompactUsd(row.volume24hUsd)} · Liq ${formatCompactUsd(row.liquidityUsd)} · ${
        row.score === null ? 'Not checked' : `Trust ${Math.round(row.score)}`
      }`}
      key={row.poolAddress}
      status={formatPct(row.change24hPct)}
      statusColor={changeColor(row.change24hPct, theme)}
      theme={theme}
      title={row.symbol}
      uri={poolUri(row.poolAddress)}
      value={formatPrice(row.priceUsd)}
    />
  )
}

function launchItem(row: LaunchRow, now: number, theme: Theme) {
  const graduated = row.graduationPct === 100
  return (
    <Row
      detail={`${formatAge(row.createdAt, now)} old · Liq ${formatCompactUsd(row.liquidityUsd)}`}
      key={row.poolAddress}
      status={
        row.graduationPct === null ? ' ' : graduated ? 'Graduated' : `${Math.floor(row.graduationPct)}% graduated`
      }
      statusColor={graduated ? palette[theme].up : palette[theme].muted}
      theme={theme}
      title={row.symbol}
      uri={poolUri(row.poolAddress)}
      value={formatPrice(row.priceUsd)}
    />
  )
}

function moverItem(row: MoverRow, theme: Theme) {
  return (
    <Row
      detail={`Vol ${formatCompactUsd(row.volume24hUsd)}`}
      key={row.id}
      status={formatPct(row.change24hPct)}
      statusColor={changeColor(row.change24hPct, theme)}
      theme={theme}
      title={row.symbol}
      uri={`https://www.coingecko.com/en/coins/${row.id}`}
      value={formatPrice(row.priceUsd)}
    />
  )
}

function portfolioItems(snapshot: PortfolioSnapshot, theme: Theme) {
  return [
    <Row
      detail={`Realized ${formatSignedUsd(snapshot.realizedPnlUsd)} · Unrealized ${formatSignedUsd(snapshot.unrealizedPnlUsd)}`}
      key="total"
      status={`${formatPct(snapshot.change24hPct)} 24h`}
      statusColor={changeColor(snapshot.change24hPct, theme)}
      theme={theme}
      title="Total value"
      uri={PORTFOLIO_SCREEN_URI}
      value={formatUsd(snapshot.totalUsd)}
    />,
    ...(snapshot.holdings ?? snapshot.top).map((holding) => (
      <Row
        detail={`${holding.balance.toLocaleString('en-US', { maximumFractionDigits: 2 })} tokens`}
        key={holding.tokenAddress}
        status={formatPct(holding.change24hPct)}
        statusColor={changeColor(holding.change24hPct, theme)}
        theme={theme}
        title={holding.symbol}
        uri={PORTFOLIO_SCREEN_URI}
        value={formatUsd(holding.valueUsd)}
      />
    )),
  ]
}

function poolUri(address: string) {
  return `https://www.geckoterminal.com/solana/pools/${address}`
}

function Row({
  detail,
  status,
  statusColor,
  theme,
  title,
  uri,
  value,
}: {
  detail: string
  status: string
  statusColor: ColorProp
  theme: Theme
  title: string
  uri: string
  value: string
}) {
  const colors = palette[theme]
  return (
    <FlexWidget clickAction="OPEN_URI" clickActionData={{ uri }} style={{ paddingBottom: 6, width: 'match_parent' }}>
      <FlexWidget
        style={{
          alignItems: 'center',
          backgroundColor: colors.card,
          borderRadius: 12,
          flexDirection: 'row',
          flexGap: 8,
          paddingHorizontal: 12,
          paddingVertical: 8,
          width: 'match_parent',
        }}
      >
        <FlexWidget style={{ flex: 1, flexDirection: 'column' }}>
          <TextWidget
            maxLines={1}
            style={{ color: colors.fg, fontSize: 14, fontWeight: '700' }}
            text={title}
            truncate="END"
          />
          <TextWidget maxLines={1} style={{ color: colors.muted, fontSize: 11 }} text={detail} truncate="END" />
        </FlexWidget>
        <FlexWidget style={{ alignItems: 'flex-end', flexDirection: 'column' }}>
          <TextWidget style={{ color: colors.fg, fontSize: 14, fontWeight: '600' }} text={value} />
          <TextWidget style={{ color: statusColor, fontSize: 12, fontWeight: '600' }} text={status} />
        </FlexWidget>
      </FlexWidget>
    </FlexWidget>
  )
}

function Message({ isError, text, theme, uri }: { isError?: boolean; text: string; theme: Theme; uri?: string }) {
  const colors = palette[theme]
  return (
    <FlexWidget
      {...(uri ? { clickAction: 'OPEN_URI' as const, clickActionData: { uri } } : {})}
      style={{ alignItems: 'center', height: 'match_parent', justifyContent: 'center', width: 'match_parent' }}
    >
      <TextWidget maxLines={2} style={{ color: isError ? colors.down : colors.fg, fontSize: 14 }} text={text} />
    </FlexWidget>
  )
}
