import Ionicons from '@expo/vector-icons/Ionicons'
import { Link } from 'expo-router'

import { Button } from '@/components/ui/button'
import { Text } from '@/components/ui/text'
import { useAllAlerts } from '@/features/alerts/data-access/alert-store'
import { ALERTS_URL } from '@/features/alerts/data-access/alerts-api'
import { COLORS } from '@/lib/look'

export function AlertsUiWalletLink() {
  const waiting = useAllAlerts().filter(({ hitPrice }) => hitPrice === undefined).length

  if (!ALERTS_URL) {
    return null
  }

  return (
    <Link asChild href="/alerts">
      <Button variant="outline">
        <Ionicons color={COLORS.wallet.ink} name="notifications-outline" size={18} />
        <Text>{waiting > 0 ? `Price alerts · ${waiting}` : 'Price alerts'}</Text>
      </Button>
    </Link>
  )
}
