import type { Address } from '@solana/kit'
import { useMobileWallet } from '@wallet-ui/react-native-kit'
import { useState } from 'react'
import { View } from 'react-native'

import { Button } from '@/components/ui/button'
import { Text } from '@/components/ui/text'
import { useAppCluster } from '@/features/cluster/data-access/cluster-provider'
import type { Coin } from '@/features/coin/data-access/coingecko-coin'
import { useBalance } from '@/features/trade/data-access/use-trade'
import { TradeSheet } from '@/features/trade/trade-sheet'
import { getSpendable, type TradeSide } from '@/features/trade/util/trade-plan'
import { WalletUiConnectButton } from '@/features/wallet/ui/wallet-ui-connect-button'

export function TradeBar({ coin: { decimals, mint, symbol } }: { coin: Coin }) {
  const { account } = useMobileWallet()
  const { cluster } = useAppCluster()
  const [trade, setTrade] = useState<{ address: Address; side: TradeSide } | null>(null)

  if (cluster.id !== 'solana:mainnet') {
    return <Text className="text-center font-strong">Switch to Mainnet in Settings to trade.</Text>
  }
  if (decimals === null) {
    return <Text className="text-center font-strong">Not tradable yet.</Text>
  }
  return (
    <>
      {account ? (
        <TradeButtons
          address={account.address}
          mint={mint}
          onSelect={(side) => setTrade({ address: account.address, side })}
        />
      ) : (
        <WalletUiConnectButton>Connect to buy</WalletUiConnectButton>
      )}
      {trade ? (
        <TradeSheet
          address={trade.address}
          coin={{ decimals, mint, symbol }}
          onClose={() => setTrade(null)}
          side={trade.side}
        />
      ) : null}
    </>
  )
}

function TradeButtons({
  address,
  mint,
  onSelect,
}: {
  address: Address
  mint: string
  onSelect: (side: TradeSide) => void
}) {
  const { data: balance } = useBalance(address, mint)
  const canSell = balance !== undefined && getSpendable(mint, balance.amount) > 0n

  return (
    <View className="flex-row gap-2.5">
      <Button className="flex-1" onPress={() => onSelect('buy')}>
        <Text>Buy</Text>
      </Button>
      {canSell ? (
        <Button className="flex-1" onPress={() => onSelect('sell')} variant="outline">
          <Text>Sell</Text>
        </Button>
      ) : null}
    </View>
  )
}
