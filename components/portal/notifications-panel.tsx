import Link from 'next/link'
import { markNotificationsReadAction } from '@/app/actions/notifications'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { formatRecordedDate } from '@/lib/portal/format'
import type { NotificationRow } from '@/lib/portal/types'

type NotificationsPanelProps = {
  notifications: NotificationRow[]
}

export function NotificationsPanel({ notifications }: NotificationsPanelProps) {
  const unreadCount = notifications.filter((notification) => !notification.read_at).length

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between gap-3">
          <CardTitle>Notifications</CardTitle>
          {unreadCount > 0 ? (
            <span className="rounded-full bg-accent px-2.5 py-0.5 text-xs font-medium text-accent-foreground">
              {unreadCount} new
            </span>
          ) : null}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {notifications.length === 0 ? (
          <p className="text-sm text-muted-foreground">Updates about your class and appointments appear here.</p>
        ) : (
          <ul className="divide-y divide-border">
            {notifications.map((notification) => (
              <li key={notification.id} className="space-y-1 py-3">
                <p className={`text-sm ${notification.read_at ? 'font-medium' : 'font-semibold'}`}>
                  {notification.link ? (
                    <Link href={notification.link} className="underline-offset-4 hover:underline">
                      {notification.title}
                    </Link>
                  ) : (
                    notification.title
                  )}
                </p>
                <p className="text-sm text-pretty text-muted-foreground">{notification.body}</p>
                <p className="text-xs text-muted-foreground">{formatRecordedDate(notification.created_at)}</p>
              </li>
            ))}
          </ul>
        )}
        {unreadCount > 0 ? (
          <form action={markNotificationsReadAction}>
            <Button type="submit" variant="outline" size="sm">
              Mark all as read
            </Button>
          </form>
        ) : null}
      </CardContent>
    </Card>
  )
}
