import { Redirect } from 'expo-router'

import { MemeFeature } from '@/features/memes/meme-feature'
import { hasSeenOnboarding } from '@/features/onboarding/data-access/onboarding-store'

export default function Widgets() {
  return hasSeenOnboarding() ? <MemeFeature /> : <Redirect href="/welcome" />
}
