import type { ToolsActionStatus } from '@/features/tools/ui/tools-ui-action-card'
import { WalletUiStatusAlert } from '@/features/wallet/ui/wallet-ui-status-alert'

export function ToolsUiStatusAlert(props: ToolsActionStatus) {
  return <WalletUiStatusAlert {...props} />
}
