import { isAddress } from '@solana/kit'
import { useLocalSearchParams } from 'expo-router'

import { Text } from '@/components/ui/text'
import { CoinUiPage } from '@/features/coin/ui/coin-ui-page'
import { FollowFeature } from '@/features/follow/follow-feature'

export default function Follow() {
  const { address } = useLocalSearchParams<'/follow/[address]'>()

  if (!isAddress(address)) {
    return (
      <CoinUiPage>
        <Text className="font-display text-[25px] leading-8" role="heading">
          Wallet not found
        </Text>
        <Text>This link doesn’t point to a Solana wallet.</Text>
      </CoinUiPage>
    )
  }

  return <FollowFeature address={address} key={address} />
}
