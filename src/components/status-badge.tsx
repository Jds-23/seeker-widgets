import { Badge } from '@/components/ui/badge'
import { Text } from '@/components/ui/text'
import { cn } from '@/lib/utils'

export type StatusBadgeTone = 'danger' | 'default' | 'success' | 'warning'

const toneClasses: Record<StatusBadgeTone, { badge: string; text: string }> = {
  danger: { badge: 'bg-destructive/15', text: 'text-destructive' },
  default: { badge: 'bg-muted', text: 'text-muted-foreground' },
  success: { badge: 'bg-success/15', text: 'text-success' },
  warning: { badge: 'bg-warning/20', text: 'text-warning' },
}

export function StatusBadge({ children, tone = 'default' }: { children: string; tone?: StatusBadgeTone }) {
  return (
    <Badge className={cn('border-transparent', toneClasses[tone].badge)}>
      <Text className={toneClasses[tone].text}>{children}</Text>
    </Badge>
  )
}
