import { useMobileWallet } from '@wallet-ui/react-native-kit'
import { useIsFocused, useRouter } from 'expo-router'
import { useEffect, useState } from 'react'
import { BackHandler } from 'react-native'

import { setOnboardingSeen } from './data-access/onboarding-store'
import { OnboardingUiAdded } from './ui/onboarding-ui-added'
import { OnboardingUiCoins } from './ui/onboarding-ui-coins'
import { OnboardingUiStart } from './ui/onboarding-ui-start'
import { OnboardingUiWallet } from './ui/onboarding-ui-wallet'
import { OnboardingUiWelcome } from './ui/onboarding-ui-welcome'

type Step = 'added' | 'coins' | 'start' | 'wallet' | 'welcome'

export function OnboardingFeature() {
  const { account } = useMobileWallet()
  const isFocused = useIsFocused()
  const router = useRouter()
  const [step, setStep] = useState<Step>('welcome')
  const [connectedAddress, setConnectedAddress] = useState<string | null>(null)
  const [addedWidget, setAddedWidget] = useState('')
  const address = connectedAddress ?? account?.address ?? null

  function finish() {
    setOnboardingSeen()
    router.replace('/')
  }

  function goBack() {
    switch (step) {
      case 'added':
        finish()
        return true
      case 'start':
        setStep(address ? 'coins' : 'wallet')
        return true
      case 'coins':
      case 'wallet':
        setStep('welcome')
        return true
      case 'welcome':
        return false
    }
  }

  useEffect(() => {
    if (!isFocused) {
      return
    }
    const subscription = BackHandler.addEventListener('hardwareBackPress', goBack)
    return () => subscription.remove()
  })

  function handleConnected(connected: string) {
    setConnectedAddress(connected)
    setStep((current) => (current === 'wallet' ? 'coins' : current))
  }

  function handleAdded(name: string) {
    setOnboardingSeen()
    setAddedWidget(name)
    setStep('added')
  }

  function goHome() {
    finish()
    BackHandler.exitApp()
  }

  if (step === 'wallet') {
    return <OnboardingUiWallet onConnected={handleConnected} onLater={() => setStep('start')} />
  }
  if (step === 'coins' && address) {
    return (
      <OnboardingUiCoins
        address={address}
        onAdded={handleAdded}
        onFinish={finish}
        onPickWidget={() => setStep('start')}
      />
    )
  }
  if (step === 'start') {
    return <OnboardingUiStart onAdded={handleAdded} onFinish={finish} />
  }
  if (step === 'added') {
    return <OnboardingUiAdded address={address} onFinish={finish} onGoHome={goHome} widgetName={addedWidget} />
  }
  return <OnboardingUiWelcome onStart={() => setStep(address ? 'coins' : 'wallet')} />
}
