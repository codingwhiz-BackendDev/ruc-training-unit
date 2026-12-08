import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { formatRecordedDate } from '@/lib/portal/format'
import type { Announcement } from '@/lib/portal/types'

type AnnouncementsListProps = {
  announcements: Announcement[]
}

export function AnnouncementsList({ announcements }: AnnouncementsListProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Announcements</CardTitle>
      </CardHeader>
      <CardContent>
        {announcements.length === 0 ? (
          <p className="text-sm text-muted-foreground">No announcements yet.</p>
        ) : (
          <ul className="space-y-5">
            {announcements.map((announcement) => (
              <li key={announcement.id} className="space-y-1">
                <p className="font-medium">{announcement.title}</p>
                <p className="text-sm whitespace-pre-line text-pretty text-muted-foreground">{announcement.body}</p>
                <p className="text-xs text-muted-foreground">{formatRecordedDate(announcement.created_at)}</p>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  )
}
