import { usePathname } from 'expo-router'
import { StatusBar } from 'expo-status-bar'

import { useTheme } from '@/features/shell/data-access/use-theme'

export function ShellUiThemeStatusBar() {
  const { isLight } = useTheme()
  const isWallet = usePathname() === '/wallet'

  return <StatusBar animated style={isLight || isWallet ? 'dark' : 'light'} />
}
