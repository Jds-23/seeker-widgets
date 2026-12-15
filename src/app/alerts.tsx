import { Text } from '@/components/ui/text'
import { AlertsUiList } from '@/features/alerts/ui/alerts-ui-list'
import { CoinUiPage } from '@/features/coin/ui/coin-ui-page'

export default function Alerts() {
  return (
    <CoinUiPage>
      <Text className="font-display text-[34px] leading-10" role="heading">
        Price alerts
      </Text>
      <AlertsUiList />
    </CoinUiPage>
  )
}
