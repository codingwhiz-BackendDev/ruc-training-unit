import { applyForTeacherAction } from '@/app/student/actions'
import { StatusBadge, type StatusTone } from '@/components/portal/status-badge'
import { SubmitButton } from '@/components/portal/submit-button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { formatRecordedDate } from '@/lib/portal/format'
import { APPLICATION_LABELS } from '@/lib/portal/labels'
import type { TeacherApplication } from '@/lib/portal/types'

const APPLICATION_TONE: Record<TeacherApplication['status'], StatusTone> = {
  pending: 'pending',
  approved: 'success',
  rejected: 'danger',
  suspended: 'danger',
}

type TeacherApplicationPanelProps = {
  application: TeacherApplication | null
}

export function TeacherApplicationPanel({ application }: TeacherApplicationPanelProps) {
  if (application) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Teaching application</CardTitle>
          <CardDescription>Submitted {formatRecordedDate(application.created_at)}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <StatusBadge
            label={APPLICATION_LABELS[application.status]}
            tone={APPLICATION_TONE[application.status]}
          />
          {application.review_note ? (
            <p className="text-sm text-pretty text-muted-foreground">{application.review_note}</p>
          ) : null}
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Become a teacher</CardTitle>
        <CardDescription>
          Members who want to serve can apply to teach. The Training Department reviews every application.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form action={applyForTeacherAction} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="motivation">Why would you like to teach?</Label>
            <Textarea id="motivation" name="motivation" required minLength={20} maxLength={2000} rows={4} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="experience">Relevant experience (optional)</Label>
            <Textarea id="experience" name="experience" maxLength={2000} rows={3} />
          </div>
          <SubmitButton className="w-full" pendingLabel="Submitting...">
            Submit application
          </SubmitButton>
        </form>
      </CardContent>
    </Card>
  )
}
