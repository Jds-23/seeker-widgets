import { StatusBar } from 'expo-status-bar'
import type { PropsWithChildren } from 'react'
import { ScopedVariables } from 'uniwind'

import type { ColorPair } from '@/lib/look'

function brightness(hex: string) {
  const [red, green, blue] = [1, 3, 5].map((start) => Number.parseInt(hex.slice(start, start + 2), 16))
  return red * 0.299 + green * 0.587 + blue * 0.114
}

export function CoinUiTheme({ children, colors: { bg, ink } }: PropsWithChildren<{ colors: ColorPair }>) {
  return (
    <ScopedVariables
      variables={{
        '--color-accent': `${ink}1f`,
        '--color-accent-foreground': ink,
        '--color-background': bg,
        '--color-border': `${ink}40`,
        '--color-card': bg,
        '--color-card-foreground': ink,
        '--color-destructive': ink,
        '--color-foreground': ink,
        '--color-muted-foreground': ink,
        '--color-primary': ink,
        '--color-primary-foreground': bg,
        '--color-secondary': `${ink}1f`,
        '--color-secondary-foreground': ink,
      }}
    >
      <StatusBar animated style={brightness(bg) > brightness(ink) ? 'dark' : 'light'} />
      {children}
    </ScopedVariables>
  )
}
