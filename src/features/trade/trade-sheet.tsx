import type { Address } from '@solana/kit'
import { useQueryClient } from '@tanstack/react-query'
import { useMobileWallet } from '@wallet-ui/react-native-kit'
import { useIsFocused, useRouter } from 'expo-router'
import { useEffect, useRef, useState } from 'react'
import { ActivityIndicator, BackHandler, Keyboard, View } from 'react-native'

import { Button } from '@/components/ui/button'
import { Text } from '@/components/ui/text'
import { WRAPPED_SOL_MINT } from '@/features/portfolio/data-access/coingecko-portfolio'
import { getWatchedAddress } from '@/features/portfolio/data-access/portfolio-store'
import { JupiterError, type JupiterOrder } from '@/features/trade/data-access/jupiter'
import {
  BALANCE_KEY,
  ORDER_KEY,
  orderOptions,
  QUOTE_MAX_AGE_MS,
  useBalance,
  useOrder,
  useRefreshAfterSwap,
} from '@/features/trade/data-access/use-trade'
import { TradeWatchOffer } from '@/features/trade/trade-watch-offer'
import { TradeUiAmountField } from '@/features/trade/ui/trade-ui-amount-field'
import { TradeUiModal } from '@/features/trade/ui/trade-ui-modal'
import { TradeUiChoices, TradeUiPriceWarning, TradeUiQuote } from '@/features/trade/ui/trade-ui-quote'
import { executeSwap } from '@/features/trade/util/execute-swap'
import {
  describeOrderError,
  describeShortage,
  describeUnsignableOrder,
  formatAmount,
  formatExactAmount,
  isShortOfSol,
} from '@/features/trade/util/format-trade'
import { parseTypedAmount } from '@/features/trade/util/parse-amount'
import { getSpendable, getTradePlan, type TradeAsset, type TradeSide } from '@/features/trade/util/trade-plan'
import { useDebouncedValue } from '@/features/trade/util/use-debounced-value'
import { WalletUiAddSol } from '@/features/wallet/ui/wallet-ui-add-sol'
import { COLORS } from '@/lib/look'
import { showToast } from '@/lib/toast'

type Stage =
  | { name: 'checking'; order: JupiterOrder }
  | { name: 'done'; summary: string; title: string }
  | { message?: string; name: 'form' }
  | { name: 'sending'; order: JupiterOrder }
  | { name: 'signing'; order: JupiterOrder }
  | { name: 'unclear' }

const TYPING_DELAY_MS = 400
const UNCLEAR_TITLE = 'Check your wallet activity'

function getPresetAmount(value: bigint, side: TradeSide, spendable: bigint | null) {
  return side === 'buy' ? value : spendable === null ? null : (spendable * value) / 100n
}

function isTooOld(updatedAt: number) {
  return Date.now() - updatedAt > QUOTE_MAX_AGE_MS
}

export function TradeSheet({
  address,
  coin,
  onClose,
  sellPercent,
  side,
}: {
  address: Address
  coin: TradeAsset
  onClose: () => void
  sellPercent?: bigint
  side: TradeSide
}) {
  const { signTransactions } = useMobileWallet()
  const isFocused = useIsFocused()
  const queryClient = useQueryClient()
  const router = useRouter()
  const refreshAfterSwap = useRefreshAfterSwap(address)
  const [choice, setChoice] = useState(() => {
    const index = getTradePlan(coin, side).choices.findIndex((item) => side === 'sell' && item.value === sellPercent)
    return index === -1 ? 1 : index
  })
  const [isAddingSol, setIsAddingSol] = useState(false)
  const [shouldFocus, setShouldFocus] = useState(true)
  const [stage, setStage] = useState<Stage>({ name: 'form' })
  const [text, setText] = useState('')
  const settledText = useDebouncedValue(text, TYPING_DELAY_MS)
  const isBusy = useRef(false)
  const isMounted = useRef(false)

  useEffect(() => {
    isMounted.current = true
    return () => {
      isMounted.current = false
    }
  }, [])

  const { asset, choices, get, pay: payAsset } = getTradePlan(coin, side)
  const balance = useBalance(address, payAsset.mint)
  const pay = { ...payAsset, decimals: balance.data?.decimals ?? payAsset.decimals }
  const spendable = balance.data ? getSpendable(pay.mint, balance.data.amount) : null
  const isOther = choice === choices.length
  const typed = isOther ? parseTypedAmount(text, { decimals: payAsset.decimals, side, spendable }) : null
  const amount = typed ? typed.amount : getPresetAmount(choices[choice].value, side, spendable)
  const isShort = amount !== null && spendable !== null && (amount === 0n || amount > spendable)

  const request = { amount: amount ?? 0n, inputMint: pay.mint, outputMint: get.mint, taker: address }
  const orderQuery = useOrder(request, {
    isIdle: isFocused && stage.name === 'form' && !isAddingSol,
    isReady: !isOther || (text === settledText && spendable !== null && !isShort),
  })
  const order = stage.name === 'checking' ? stage.order : orderQuery.isError ? null : (orderQuery.data ?? null)

  const canReview =
    stage.name === 'form' &&
    amount !== null &&
    balance.isSuccess &&
    !balance.isFetching &&
    !isShort &&
    Boolean(order?.transaction)

  const problem = balance.isError
    ? 'Could not load your balance. Check your internet and try again.'
    : typed?.problem
      ? typed.problem
      : isShort
        ? describeShortage(pay)
        : orderQuery.isError
          ? describeOrderError(orderQuery.error)
          : order && !order.transaction
            ? describeUnsignableOrder(order, pay)
            : null
  const isSolShort =
    (side === 'buy' && isShort && pay.mint === WRAPPED_SOL_MINT) || (order !== null && isShortOfSol(order, pay))
  const isUntradable = orderQuery.error instanceof JupiterError && orderQuery.error.status === 400
  const canRetry = balance.isError || (orderQuery.isError && !isUntradable && !isShort)
  const status =
    problem ??
    (typed?.isEmpty
      ? 'Type an amount.'
      : stage.name === 'checking' || balance.isFetching || !order
        ? 'Getting the latest price…'
        : null)

  async function runTrade(shown: JupiterOrder): Promise<Stage | null> {
    let next = shown
    if (isTooOld(orderQuery.dataUpdatedAt)) {
      setStage({ name: 'checking', order: shown })
      try {
        next = await queryClient.fetchQuery({ ...orderOptions(request), staleTime: 0 })
      } catch {
        return { name: 'form' }
      }
      if (!isMounted.current) {
        return null
      }
      if (!next.transaction) {
        return { name: 'form' }
      }
      if (BigInt(next.otherAmountThreshold) < BigInt(shown.otherAmountThreshold)) {
        return { message: 'The price changed. Check the new amounts.', name: 'form' }
      }
    }

    setStage({ name: 'signing', order: next })
    const result = await executeSwap({
      address,
      onSigned: () => setStage({ name: 'sending', order: next }),
      order: next,
      signTransactions,
    })

    switch (result.status) {
      case 'success': {
        const paid = formatAmount(result.paid ?? BigInt(next.inAmount), pay)
        const title =
          result.received === null
            ? `You got about ${formatAmount(BigInt(next.outAmount), get)}`
            : `You got ${formatAmount(result.received, get)}`
        const widgets = getWatchedAddress() === address ? ' Your widgets update in about a minute.' : ''
        refreshAfterSwap()
        return { name: 'done', summary: `For ${paid}.${widgets}`, title }
      }
      case 'unclear':
        refreshAfterSwap()
        return { name: 'unclear' }
      case 'rejected':
        void queryClient.resetQueries({ queryKey: [ORDER_KEY] })
        return { message: 'You rejected it. Nothing was sent.', name: 'form' }
      case 'failed':
        void queryClient.resetQueries({ queryKey: [ORDER_KEY] })
        void queryClient.invalidateQueries({ queryKey: [BALANCE_KEY] })
        return { message: result.reason, name: 'form' }
    }
  }

  async function handleReview() {
    if (!canReview || !order || isBusy.current) {
      return
    }
    isBusy.current = true
    Keyboard.dismiss()
    setShouldFocus(false)
    const next = await runTrade(order)
    isBusy.current = false
    if (!next) {
      return
    }
    if (isMounted.current) {
      setStage(next)
    } else if (next.name === 'done') {
      showToast(next.title)
    } else if (next.name === 'unclear') {
      showToast(UNCLEAR_TITLE, 'We can’t tell if the swap went through.')
    } else if (next.name === 'form' && next.message) {
      showToast(next.message)
    }
  }

  function handleChoice(index: number) {
    if (isBusy.current) {
      return
    }
    setChoice(index)
    setShouldFocus(true)
    setStage({ name: 'form' })
  }

  function handleText(value: string) {
    if (isBusy.current) {
      return
    }
    setText(value)
    setStage({ name: 'form' })
  }

  function handleAddSol() {
    Keyboard.dismiss()
    setShouldFocus(false)
    setIsAddingSol(true)
  }

  function handleSolAdded() {
    setIsAddingSol(false)
    void balance.refetch()
    if (order) {
      void orderQuery.refetch()
    }
  }

  function handleRetry() {
    if (balance.isError) {
      void balance.refetch()
    }
    if (orderQuery.isError) {
      void orderQuery.refetch()
    }
  }

  function handleOpenActivity() {
    onClose()
    router.push('/wallet/activity')
  }

  const formTitle = `${side === 'buy' ? 'Buy' : 'Sell'} ${asset.symbol}`
  const titles: Record<Stage['name'], string> = {
    checking: formTitle,
    done: stage.name === 'done' ? stage.title : '',
    form: formTitle,
    sending: 'Sending…',
    signing: 'Approve it in your wallet',
    unclear: UNCLEAR_TITLE,
  }
  const isForm = stage.name === 'form' || stage.name === 'checking'
  const isLocked = stage.name === 'signing' || stage.name === 'sending'

  if (isAddingSol) {
    return <WalletUiAddSol address={address} onClose={handleSolAdded} />
  }

  return (
    <TradeUiModal
      canClose={!isLocked}
      footer={
        isForm ? (
          <>
            {order ? <TradeUiPriceWarning order={order} /> : null}
            <View accessibilityLiveRegion="polite" className="gap-1">
              {stage.name === 'form' && stage.message ? <Text className="font-strong">{stage.message}</Text> : null}
              {status ? <Text className={problem ? 'font-strong' : undefined}>{status}</Text> : null}
            </View>
            {canRetry ? (
              <Button disabled={balance.isFetching || orderQuery.isFetching} onPress={handleRetry} variant="outline">
                <Text>Try again</Text>
              </Button>
            ) : null}
            <View className="flex-row gap-2.5">
              {isSolShort && stage.name === 'form' ? (
                <Button className="flex-1 px-2" onPress={handleAddSol} variant="outline">
                  <Text>Add SOL</Text>
                </Button>
              ) : null}
              <Button className="flex-1 px-2" disabled={!canReview} onPress={() => void handleReview()}>
                <Text>Review in wallet</Text>
              </Button>
            </View>
          </>
        ) : null
      }
      onClose={onClose}
      title={titles[stage.name]}
      visible={isFocused || stage.name !== 'form'}
    >
      {isForm ? (
        <>
          <TradeUiChoices
            choices={[...choices, { label: 'Other' }]}
            disabled={stage.name === 'checking'}
            onSelect={handleChoice}
            selected={choice}
          />
          {isOther ? (
            <TradeUiAmountField
              autoFocus={shouldFocus}
              disabled={stage.name === 'checking'}
              onChange={handleText}
              side={side}
              symbol={pay.symbol}
              value={text}
            />
          ) : null}
          <TradeUiQuote amount={amount} balance={balance.data?.amount ?? null} get={get} order={order} pay={pay} />
        </>
      ) : null}

      {stage.name === 'signing' || stage.name === 'sending' ? (
        <>
          <Text accessibilityLiveRegion="polite">
            {stage.name === 'sending'
              ? 'Waiting for Solana to confirm.'
              : `You pay ${formatExactAmount(BigInt(stage.order.inAmount), pay)} and get at least ${formatAmount(BigInt(stage.order.otherAmountThreshold), get)}.`}
          </Text>
          <ActivityIndicator className="py-4" color={COLORS.sheet.ink} />
        </>
      ) : null}

      {stage.name === 'done' ? (
        <>
          <Text accessibilityLiveRegion="polite">{stage.summary}</Text>
          {side === 'buy' ? <TradeWatchOffer coin={coin} /> : null}
          <View className="flex-row gap-2.5">
            <Button className="flex-1 px-2" onPress={() => BackHandler.exitApp()} variant="outline">
              <Text>Back to home screen</Text>
            </Button>
            <Button className="flex-1 px-2" onPress={onClose}>
              <Text>Done</Text>
            </Button>
          </View>
        </>
      ) : null}

      {stage.name === 'unclear' ? (
        <>
          <Text accessibilityLiveRegion="polite">
            We can’t tell if the swap went through. It may still land in the next minute, so check your activity before
            you trade again.
          </Text>
          <Button onPress={handleOpenActivity}>
            <Text>Open wallet activity</Text>
          </Button>
        </>
      ) : null}
    </TradeUiModal>
  )
}
