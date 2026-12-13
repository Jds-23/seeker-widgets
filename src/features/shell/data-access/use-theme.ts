import * as SystemUI from 'expo-system-ui'
import { useEffect } from 'react'
import { Uniwind, useUniwind } from 'uniwind'

import { COLORS, FONTS, LINE_COLORS, MUTED_COLORS } from '@/lib/look'

export type Theme = 'dark' | 'light' | 'system'
export type ThemeOption = { label: string; name: Theme }

const themes: ThemeOption[] = [
  { label: 'Dark', name: 'dark' },
  { label: 'Light', name: 'light' },
  { label: 'System', name: 'system' },
]

export interface UseThemeResult {
  activeTheme: Theme
  backgroundColor: string
  foregroundColor: string
  iconColor: { default: string; selected: string }
  indicatorColor: string
  isDark: boolean
  isLight: boolean
  lineColor: string
  mutedColor: string
  navigationHeaderOptions: {
    headerShadowVisible: false
    headerStyle: { backgroundColor: string }
    headerTitleAlign: 'left'
    headerTintColor: string
    headerTitleStyle: { color: string; fontFamily: string; fontSize: number; fontWeight: 'normal' }
  }
  theme: 'dark' | 'light'
  themes: ThemeOption[]
  tintColor: string
}

export function setTheme(theme: Theme) {
  Uniwind.setTheme(theme)
}

export function useTheme(): UseThemeResult {
  const { hasAdaptiveThemes, theme } = useUniwind()
  const isDark = theme === 'dark'
  const isLight = theme === 'light'
  const { bg: backgroundColor, ink: foregroundColor } = isLight ? COLORS.paper : COLORS.ink
  const lineColor = isLight ? LINE_COLORS.light : LINE_COLORS.dark
  const mutedColor = isLight ? MUTED_COLORS.light : MUTED_COLORS.dark

  useEffect(() => {
    SystemUI.setBackgroundColorAsync(backgroundColor).catch(() => undefined)
  }, [backgroundColor])

  return {
    activeTheme: hasAdaptiveThemes ? 'system' : theme,
    backgroundColor,
    foregroundColor,
    iconColor: { default: mutedColor, selected: foregroundColor },
    indicatorColor: lineColor,
    isDark,
    isLight,
    lineColor,
    mutedColor,
    navigationHeaderOptions: {
      headerShadowVisible: false,
      headerStyle: { backgroundColor },
      headerTitleAlign: 'left',
      headerTintColor: foregroundColor,
      headerTitleStyle: { color: foregroundColor, fontFamily: FONTS.display, fontSize: 25, fontWeight: 'normal' },
    },
    theme,
    themes,
    tintColor: foregroundColor,
  }
}
