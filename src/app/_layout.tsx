import '../global.css'

import { Stack } from 'expo-router/stack'

import { AlertResponses } from '@/features/alerts/alert-responses'
import { AppProviders } from '@/features/core/data-access/app-providers'

export default function Layout() {
  return (
    <AppProviders>
      <Stack screenOptions={{ headerShown: false }} />
      <AlertResponses />
    </AppProviders>
  )
}
