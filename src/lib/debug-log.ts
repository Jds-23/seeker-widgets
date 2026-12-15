import { getPermissionsAsync } from 'expo-notifications'
import { Platform } from 'react-native'
import { createMMKV } from 'react-native-mmkv'

import packageJson from '../../package.json'

const storage = createMMKV({ id: 'debug-log' })

const ENTRIES_KEY = 'entries'
const MAX_ENTRIES = 20
const MAX_STACK = 800

type DebugEntry = {
  at: string
  cause?: string
  code?: string
  message: string
  name?: string
  stack?: string
  where: string
}

function readEntries(): DebugEntry[] {
  const raw = storage.getString(ENTRIES_KEY)
  if (!raw) {
    return []
  }
  try {
    return JSON.parse(raw) as DebugEntry[]
  } catch {
    return []
  }
}

function describe(value: unknown): string {
  if (value instanceof Error) {
    return `${value.name}: ${value.message}`
  }
  if (typeof value === 'string') {
    return value
  }
  try {
    return JSON.stringify(value)
  } catch {
    return String(value)
  }
}

export function logError(where: string, error: unknown): void {
  const entry: DebugEntry = { at: new Date().toISOString(), message: describe(error), where }
  if (error instanceof Error) {
    entry.name = error.name
    entry.message = error.message
    entry.stack = error.stack?.slice(0, MAX_STACK)
    if (error.cause !== undefined) {
      entry.cause = describe(error.cause)
    }
  }
  if (error && typeof error === 'object' && 'code' in error) {
    entry.code = String((error as { code: unknown }).code)
  }
  try {
    storage.set(ENTRIES_KEY, JSON.stringify([entry, ...readEntries()].slice(0, MAX_ENTRIES)))
  } catch {}
}

export async function debugReport(): Promise<string> {
  const constants = Platform.constants as Record<string, unknown>
  const permission = await getPermissionsAsync()
    .then(({ granted, status }) => `${status}${granted ? ' (granted)' : ''}`)
    .catch((error: unknown) => `unknown (${describe(error)})`)
  const entries = readEntries()
  const lines = [
    `Tape ${packageJson.version}`,
    `Device: ${constants.Brand ?? '?'} ${constants.Model ?? '?'} (${constants.Manufacturer ?? '?'})`,
    `Android ${constants.Release ?? '?'}, SDK ${Platform.Version}`,
    `Alerts server set: ${process.env.EXPO_PUBLIC_ALERTS_URL ? 'yes' : 'no'}`,
    `Notifications: ${permission}`,
    `Time: ${new Date().toISOString()}`,
    '',
    entries.length === 0 ? 'No errors saved.' : `Errors (${entries.length}, newest first):`,
    ...entries.flatMap((entry) => [
      '',
      `[${entry.at}] ${entry.where}`,
      `${entry.name ? `${entry.name}: ` : ''}${entry.message}`,
      ...(entry.code ? [`code: ${entry.code}`] : []),
      ...(entry.cause ? [`cause: ${entry.cause}`] : []),
      ...(entry.stack ? [entry.stack] : []),
    ]),
  ]
  return lines.join('\n')
}
