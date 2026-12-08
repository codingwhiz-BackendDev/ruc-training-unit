import { createAnnouncementAction } from '@/app/admin/actions'
import { AnnouncementsList } from '@/components/portal/announcements-list'
import { SubmitButton } from '@/components/portal/submit-button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { selectClassName } from '@/lib/portal/ui'
import type { Announcement } from '@/lib/portal/types'

type AnnouncementsPanelProps = {
  announcements: Announcement[]
}

export function AnnouncementsPanel({ announcements }: AnnouncementsPanelProps) {
  return (
    <section id="announcements" aria-labelledby="announcements-admin-heading" className="scroll-mt-8 space-y-6">
      <Card>
        <CardHeader>
          <CardTitle id="announcements-admin-heading">Publish an announcement</CardTitle>
          <CardDescription>Visible on the dashboards of the chosen audience.</CardDescription>
        </CardHeader>
        <CardContent>
          <form action={createAnnouncementAction} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="announcement-title">Title</Label>
              <Input id="announcement-title" name="title" required minLength={3} maxLength={150} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="announcement-audience">Audience</Label>
              <select id="announcement-audience" name="audience" defaultValue="all" className={selectClassName}>
                <option value="all">Everyone</option>
                <option value="student">Students</option>
                <option value="teacher">Teachers</option>
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="announcement-body">Message</Label>
              <Textarea id="announcement-body" name="body" required minLength={3} maxLength={5000} rows={4} />
            </div>
            <SubmitButton className="w-full" pendingLabel="Publishing...">
              Publish announcement
            </SubmitButton>
          </form>
        </CardContent>
      </Card>
      <AnnouncementsList announcements={announcements} />
    </section>
  )
}
