import Ionicons from '@expo/vector-icons/Ionicons'
import { useRouter } from 'expo-router'
import { useEffect, useState } from 'react'
import { Pressable, View } from 'react-native'

import { Button } from '@/components/ui/button'
import { Card, CardDescription, CardTitle } from '@/components/ui/card'
import { Text } from '@/components/ui/text'
import {
  dismissPromo,
  getWatchedAddress,
  isPromoDismissed,
  setLastConnectedAddress,
} from '@/features/portfolio/data-access/portfolio-store'
import { useTrackPortfolio } from '@/features/portfolio/data-access/use-track-portfolio'
import { pinPortfolioWidget } from '@/features/portfolio/widget/widget-task-handler'
import { useTheme } from '@/features/shell/data-access/use-theme'

/** Offers to put the connected wallet on the home screen, until it is tracked or dismissed. */
export function PortfolioPromoCard({ address }: { address: string }) {
  const { mutedColor, tintColor } = useTheme()
  const router = useRouter()
  const track = useTrackPortfolio()
  const [hidden, setHidden] = useState(() => getWatchedAddress() === address || isPromoDismissed(address))

  useEffect(() => {
    // The widget configuration screen runs without the wallet provider; this lets it offer this wallet.
    setLastConnectedAddress(address)
  }, [address])

  if (hidden) {
    return null
  }

  async function trackAndPin() {
    // Start loading the portfolio, but open the pin prompt straight away so it feels instant.
    track.mutate(address)
    const pinned = await pinPortfolioWidget()
    setHidden(true)
    if (!pinned) {
      router.push('/tools/portfolio')
    }
  }

  return (
    <Card className="gap-3 p-5">
      <View className="flex-row items-center gap-2">
        <Ionicons color={tintColor} name="pie-chart-outline" size={22} />
        <CardTitle className="flex-1 text-lg font-bold">Track this wallet on your home screen</CardTitle>
        <Pressable
          accessibilityLabel="Dismiss"
          accessibilityRole="button"
          hitSlop={12}
          onPress={() => {
            dismissPromo(address)
            setHidden(true)
          }}
        >
          <Ionicons color={mutedColor} name="close" size={20} />
        </Pressable>
      </View>
      <CardDescription>
        A widget with this wallet’s value, 24h move, PnL and top holdings, plus value charts in Tools.
      </CardDescription>
      <View className="flex-row gap-2">
        <Button className="flex-1" onPress={() => void trackAndPin()}>
          <Ionicons color="white" name="add-circle-outline" size={18} />
          <Text>Add widget</Text>
        </Button>
        <Button
          className="flex-1"
          onPress={() => {
            track.mutate(address)
            router.push('/tools/portfolio')
          }}
          variant="outline"
        >
          <Text>See charts</Text>
        </Button>
      </View>
    </Card>
  )
}
