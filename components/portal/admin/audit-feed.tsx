import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { formatRecordedDate } from '@/lib/portal/format'

export type AuditEntry = {
  id: string
  action: string
  entity: string
  entity_id: string | null
  created_at: string
}

type AuditFeedProps = {
  entries: AuditEntry[]
}

export function AuditFeed({ entries }: AuditFeedProps) {
  return (
    <section id="activity" aria-labelledby="activity-heading" className="scroll-mt-8">
      <Card>
        <CardHeader>
          <CardTitle id="activity-heading">Recent activity</CardTitle>
        </CardHeader>
        <CardContent>
          {entries.length === 0 ? (
            <p className="text-sm text-muted-foreground">Administrative changes appear here.</p>
          ) : (
            <ul className="divide-y divide-border">
              {entries.map((entry) => (
                <li key={entry.id} className="space-y-1 py-3">
                  <p className="text-sm font-medium">{entry.action.replaceAll('_', ' ').replaceAll('.', ': ')}</p>
                  <p className="text-xs text-muted-foreground">{formatRecordedDate(entry.created_at)}</p>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </section>
  )
}
