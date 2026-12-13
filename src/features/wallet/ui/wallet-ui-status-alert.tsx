import { CircleAlert, CircleCheck } from 'lucide-react-native'

import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'

type WalletUiStatusAlertProps = {
  description: string
  status: 'danger' | 'success'
  title: string
}

export function WalletUiStatusAlert({ description, status, title }: WalletUiStatusAlertProps) {
  const isDanger = status === 'danger'

  return (
    <Alert
      icon={isDanger ? CircleAlert : CircleCheck}
      iconClassName={isDanger ? undefined : 'text-success'}
      variant={isDanger ? 'destructive' : 'default'}
    >
      <AlertTitle className={isDanger ? undefined : 'text-success'}>{title}</AlertTitle>
      <AlertDescription>{description}</AlertDescription>
    </Alert>
  )
}
