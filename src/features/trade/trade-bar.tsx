import type { Address } from '@solana/kit'
import { useMobileWallet } from '@wallet-ui/react-native-kit'
import { useEffect, useState } from 'react'
import { View } from 'react-native'

import { Button } from '@/components/ui/button'
import { Text } from '@/components/ui/text'
import { useAppCluster } from '@/features/cluster/data-access/cluster-provider'
import type { Coin } from '@/features/coin/data-access/coingecko-coin'
import { useBalance } from '@/features/trade/data-access/use-trade'
import { TradeSheet } from '@/features/trade/trade-sheet'
import { getSpendable, type TradeSide } from '@/features/trade/util/trade-plan'
import { WalletUiConnectButton } from '@/features/wallet/ui/wallet-ui-connect-button'

export function TradeBar({
  coin: { decimals, mint, symbol },
  openSide,
  sellPercent,
}: {
  coin: Coin
  openSide?: TradeSide
  sellPercent?: bigint
}) {
  const { account } = useMobileWallet()
  const { cluster } = useAppCluster()
  const [pendingSide, setPendingSide] = useState(openSide)
  const [pendingPercent, setPendingPercent] = useState(sellPercent)
  const [trade, setTrade] = useState<{ address: Address; percent?: bigint; side: TradeSide } | null>(null)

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
          onSkipPending={() => {
            setPendingSide(undefined)
            setPendingPercent(undefined)
          }}
          onSelect={(side) => {
            setPendingSide(undefined)
            setPendingPercent(undefined)
            setTrade({ address: account.address, percent: pendingPercent, side })
          }}
          pendingSide={pendingSide}
        />
      ) : (
        <WalletUiConnectButton>Connect to buy</WalletUiConnectButton>
      )}
      {trade ? (
        <TradeSheet
          address={trade.address}
          coin={{ decimals, mint, symbol }}
          onClose={() => setTrade(null)}
          sellPercent={trade.percent}
          side={trade.side}
        />
      ) : null}
    </>
  )
}

function TradeButtons({
  address,
  mint,
  onSkipPending,
  onSelect,
  pendingSide,
}: {
  address: Address
  mint: string
  onSkipPending: () => void
  onSelect: (side: TradeSide) => void
  pendingSide: TradeSide | undefined
}) {
  const { data: balance, isFetching } = useBalance(address, mint)
  const canSell = balance !== undefined && getSpendable(mint, balance.amount) > 0n

  useEffect(() => {
    if (pendingSide === 'buy' || (pendingSide === 'sell' && canSell)) {
      onSelect(pendingSide)
    } else if (pendingSide && !isFetching) {
      onSkipPending()
    }
  }, [canSell, isFetching, onSkipPending, onSelect, pendingSide])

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
