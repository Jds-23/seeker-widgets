import Ionicons from '@expo/vector-icons/Ionicons'
import { useMobileWallet } from '@wallet-ui/react-native-kit'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { useState } from 'react'
import { Linking, Pressable, View } from 'react-native'
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated'

import { useAppCluster } from '@/features/cluster/data-access/cluster-provider'
import { useTheme } from '@/features/shell/data-access/use-theme'
import { ShellUiPage } from '@/features/shell/ui/shell-ui-page'
import { WalletUiConnectButton } from '@/features/wallet/ui/wallet-ui-connect-button'
import { WalletUiStatusAlert } from '@/features/wallet/ui/wallet-ui-status-alert'
import { useWalletSignAndSendTransaction } from '@/features/wallet/data-access/use-wallet-sign-and-send-transaction'
import { formatError } from '@/features/wallet/util/format-error'
import { Text } from '@/components/ui/text'

const FORTUNES = [
  'Your next transaction will confirm in under 400ms. Probably.',
  'A rug you avoid today is a gain you keep tomorrow.',
  'You will find great value in reading the docs before shipping.',
  'Your seed phrase is safe as long as it stays off screenshots.',
  'A mysterious airdrop is in your future. Check devnet.',
  'The blockhash you seek has already expired. Fetch a new one.',
  'Patience, young validator. Finality comes to those who wait.',
  'Someone will ask you "wen token". Smile and say nothing.',
  'You will write a program with zero compute unit waste. Legends speak of it.',
  'Good fortune follows those who simulate before they send.',
  'An unexpected 0x1 error will teach you something valuable.',
  'Your wallet holds more than SOL. It holds potential.',
  'Lamports saved are lamports earned.',
  'A friend will soon ask you to explain Solana. Be kind.',
  'You will merge on the first try today. Enjoy it, it is rare.',
] as const

function pickFortune(previous: string | null) {
  const options = FORTUNES.filter((fortune) => fortune !== previous)
  return options[Math.floor(Math.random() * options.length)]
}

function explorerUrl(signature: string, clusterId: string) {
  const cluster = clusterId.replace('solana:', '')
  const query = cluster === 'mainnet' ? '' : `?cluster=${cluster}`
  return `https://explorer.solana.com/tx/${signature}${query}`
}

export function ToolsFeatureFortune() {
  const wallet = useMobileWallet()
  const { client, cluster } = useAppCluster()
  const { tintColor } = useTheme()
  const [fortune, setFortune] = useState<string | null>(null)
  const [signature, setSignature] = useState<string | null>(null)

  const rotation = useSharedValue(0)
  const scale = useSharedValue(1)
  const cookieStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rotation.get()}deg` }, { scale: scale.get() }],
  }))

  const fortuneOpacity = useSharedValue(0)
  const fortuneStyle = useAnimatedStyle(() => ({
    opacity: fortuneOpacity.get(),
    transform: [{ translateY: (1 - fortuneOpacity.get()) * 12 }],
  }))

  function crackCookie() {
    rotation.set(
      withSequence(
        withTiming(-14, { duration: 70 }),
        withTiming(14, { duration: 70 }),
        withTiming(-10, { duration: 70 }),
        withTiming(10, { duration: 70 }),
        withTiming(0, { duration: 70 }),
      ),
    )
    scale.set(withSequence(withTiming(1.25, { duration: 150 }), withSpring(1)))
    fortuneOpacity.set(0)
    fortuneOpacity.set(withTiming(1, { duration: 450 }))
    setFortune((previous) => pickFortune(previous))
    setSignature(null)
  }

  return (
    <ShellUiPage>
      <Card className="w-full items-center gap-4 p-6">
        <Pressable accessibilityLabel="Crack a fortune cookie" accessibilityRole="button" onPress={crackCookie}>
          <Animated.Text style={[{ fontSize: 96 }, cookieStyle]}>🥠</Animated.Text>
        </Pressable>
        <Text className="text-center text-sm text-neutral-500 dark:text-neutral-400">
          {fortune ? 'Tap the cookie for another fortune' : 'Tap the cookie to crack it open'}
        </Text>
        {fortune ? (
          <Animated.View style={fortuneStyle}>
            <Text className="text-center text-xl font-semibold leading-relaxed text-neutral-900 dark:text-white">
              “{fortune}”
            </Text>
          </Animated.View>
        ) : null}
      </Card>

      {fortune ? (
        wallet.account ? (
          <FortuneSealer
            account={wallet.account}
            client={client}
            clusterId={cluster.id}
            fortune={fortune}
            getTransactionSigner={wallet.getTransactionSigner}
            onSealed={setSignature}
            signature={signature}
            tintColor={tintColor}
          />
        ) : (
          <WalletUiConnectButton connect={wallet.connect} size="lg">
            Connect wallet to seal it on-chain
          </WalletUiConnectButton>
        )
      ) : null}
    </ShellUiPage>
  )
}

function FortuneSealer({
  account,
  client,
  clusterId,
  fortune,
  getTransactionSigner,
  onSealed,
  signature,
  tintColor,
}: {
  account: NonNullable<ReturnType<typeof useMobileWallet>['account']>
  client: ReturnType<typeof useAppCluster>['client']
  clusterId: string
  fortune: string
  getTransactionSigner: ReturnType<typeof useMobileWallet>['getTransactionSigner']
  onSealed(signature: string): void
  signature: string | null
  tintColor: string
}) {
  const sealer = useWalletSignAndSendTransaction({ account, client, getTransactionSigner })
  const canOpenExplorer = signature !== null && !clusterId.endsWith('localnet')

  return (
    <View className="gap-3">
      {signature ? (
        <>
          <WalletUiStatusAlert
            description={`Your fortune is now on Solana forever. Signature: ${signature.slice(0, 8)}...${signature.slice(-8)}`}
            status="success"
            title="Fortune sealed"
          />
          {canOpenExplorer ? (
            <Button onPress={() => void Linking.openURL(explorerUrl(signature, clusterId))} variant="outline">
              <View className="flex-row items-center justify-center gap-2">
                <Ionicons color={tintColor} name="open-outline" size={18} />
                <Text>View on Solana Explorer</Text>
              </View>
            </Button>
          ) : null}
        </>
      ) : (
        <Button
          disabled={sealer.isPending}
          onPress={() => sealer.mutate(`🥠 ${fortune}`, { onSuccess: onSealed })}
          size="lg"
        >
          <View className="flex-row items-center justify-center gap-2">
            <Ionicons color="white" name="sparkles-outline" size={18} />
            <Text>{sealer.isPending ? 'Sealing...' : 'Seal it on-chain'}</Text>
          </View>
        </Button>
      )}
      {sealer.isError ? (
        <WalletUiStatusAlert description={formatError(sealer.error)} status="danger" title="Could not seal fortune" />
      ) : null}
    </View>
  )
}
