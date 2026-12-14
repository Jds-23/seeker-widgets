export const FONTS = {
  body: 'Figtree-SemiBold',
  bold: 'Figtree-ExtraBold',
  display: 'Anybody-Black',
  displayCondensed: 'Anybody-SemiCondensedBlack',
} as const

export type ColorPair = { bg: `#${string}`; ink: `#${string}` }

export const COLORS = {
  ink: { bg: '#141414', ink: '#fbfaf6' },
  launch: { bg: '#ffd400', ink: '#111111' },
  news: { bg: '#d90d22', ink: '#ffffff' },
  paper: { bg: '#fbfaf6', ink: '#141414' },
  sheet: { bg: '#ffffff', ink: '#141416' },
  wallet: { bg: '#c9b2ff', ink: '#1f0f4d' },
} as const satisfies Record<string, ColorPair>

export const MUTED_COLORS = { dark: '#a8a69f', light: '#5f5d57', wallet: '#43337a' } as const

export const LINE_COLORS = {
  dark: 'rgba(251, 250, 246, 0.2)',
  light: 'rgba(20, 20, 20, 0.2)',
  sheet: 'rgba(20, 20, 22, 0.25)',
  wallet: 'rgba(31, 15, 77, 0.25)',
} as const

export const SHEET_CHIP_COLOR = '#ececf0'

export const CHANGE_COLORS = {
  dark: { down: '#ff6467', up: '#00bc7d' },
  light: { down: '#b80008', up: '#0f6b34' },
  wallet: { down: '#960006', up: '#0a5227' },
} as const

export const COIN_COLORS: Record<string, ColorPair> = {
  BONK: { bg: '#ff9d1e', ink: '#2b1600' },
  BUTTCOIN: { bg: '#ffc46b', ink: '#3a1d00' },
  FARTCOIN: { bg: '#c5dd8a', ink: '#1f2e05' },
  MARO: { bg: '#0b4a3a', ink: '#ffd84a' },
  MOODENG: { bg: '#0a2742', ink: '#ffffff' },
  PENGU: { bg: '#bfe3f2', ink: '#0d2c3a' },
  PENGUIN: { bg: '#a9b8e6', ink: '#101a45' },
  POPCAT: { bg: '#eddedc', ink: '#4a1620' },
  POPPY: { bg: '#f5402c', ink: '#2b0500' },
  SOL: { bg: '#fbfaf6', ink: '#141414' },
  WIF: { bg: '#e9c09a', ink: '#3a1c08' },
}

export const COIN_PALETTE: ColorPair[] = [
  { bg: '#ff7ac2', ink: '#3d0024' },
  { bg: '#1f4fd8', ink: '#ffffff' },
  { bg: '#00a878', ink: '#00241a' },
  { bg: '#7b2ff2', ink: '#ffffff' },
  { bg: '#ff8a5c', ink: '#3a1100' },
  { bg: '#6fd6e8', ink: '#05303a' },
  { bg: '#5c1a3d', ink: '#ffc2dd' },
  { bg: '#b6f09c', ink: '#12380a' },
  { bg: '#7a4221', ink: '#ffe3c2' },
  { bg: '#0f5c63', ink: '#c8fff2' },
  { bg: '#66731a', ink: '#fbffdc' },
  { bg: '#b3126e', ink: '#ffffff' },
]

function hashMint(mint: string) {
  return [...mint].reduce((hash, char) => (hash * 31 + char.charCodeAt(0)) % 1_000_003, 0)
}

export function coinColors(symbol: string, mint: string, isYoung: boolean): ColorPair {
  const listed = COIN_COLORS[symbol.replace(/^\$/, '').toUpperCase()]
  return listed ?? (isYoung ? COLORS.launch : COIN_PALETTE[hashMint(mint) % COIN_PALETTE.length])
}
