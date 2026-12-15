import type { NotificationTaskPayload } from 'expo-notifications'
import { defineTask } from 'expo-task-manager'

import { parseAlertPush } from '@/features/alerts/util/parse-alert-push'
import { renderAlertWidgets } from '@/features/alerts/widget/price-alert-task-handler'

import { markHit } from './alert-store'

export const ALERT_TASK = 'price-alert'

function readPush(payload: NotificationTaskPayload) {
  if ('actionIdentifier' in payload || !payload.data?.dataString) {
    return null
  }
  try {
    return parseAlertPush(JSON.parse(payload.data.dataString))
  } catch {
    return null
  }
}

defineTask<NotificationTaskPayload>(ALERT_TASK, async ({ data }) => {
  const push = readPush(data)
  if (push) {
    if (push.kind === 'price') {
      markHit(push)
    }
    await renderAlertWidgets()
  }
})
