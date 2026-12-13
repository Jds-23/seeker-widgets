import type { PropsWithChildren } from 'react'
import { ScopedVariables } from 'uniwind'

import { CHANGE_COLORS, COLORS, LINE_COLORS, MUTED_COLORS } from '@/lib/look'

const { bg, ink } = COLORS.wallet
const SOFT = '#b598f7'

const walletVariables = {
  '--color-accent': SOFT,
  '--color-accent-foreground': ink,
  '--color-background': bg,
  '--color-border': LINE_COLORS.wallet,
  '--color-card': bg,
  '--color-card-foreground': ink,
  '--color-destructive': CHANGE_COLORS.wallet.down,
  '--color-foreground': ink,
  '--color-input': ink,
  '--color-muted': SOFT,
  '--color-muted-foreground': MUTED_COLORS.wallet,
  '--color-primary': ink,
  '--color-primary-foreground': bg,
  '--color-ring': ink,
  '--color-secondary': SOFT,
  '--color-secondary-foreground': ink,
  '--color-success': CHANGE_COLORS.wallet.up,
  '--color-warning': ink,
}

export function WalletUiTheme({ children }: PropsWithChildren) {
  return <ScopedVariables variables={walletVariables}>{children}</ScopedVariables>
}
