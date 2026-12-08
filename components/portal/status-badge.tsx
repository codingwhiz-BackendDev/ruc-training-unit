export type StatusTone = 'success' | 'pending' | 'neutral' | 'danger'

const TONE_CLASSES: Record<StatusTone, string> = {
  success: 'bg-success/15 text-success',
  pending: 'bg-accent/30 text-foreground',
  neutral: 'bg-muted text-muted-foreground',
  danger: 'bg-destructive/10 text-destructive',
}

type StatusBadgeProps = {
  label: string
  tone: StatusTone
}

export function StatusBadge({ label, tone }: StatusBadgeProps) {
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${TONE_CLASSES[tone]}`}>
      {label}
    </span>
  )
}
