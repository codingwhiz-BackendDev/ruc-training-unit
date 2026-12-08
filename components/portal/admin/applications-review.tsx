import { reviewTeacherApplicationAction } from '@/app/admin/actions'
import { StatusBadge, type StatusTone } from '@/components/portal/status-badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { APPLICATION_LABELS } from '@/lib/portal/labels'
import { formatRecordedDate } from '@/lib/portal/format'
import type { TeacherApplication } from '@/lib/portal/types'

export type ApplicationWithApplicant = TeacherApplication & {
  applicant: {
    full_name: string
    email: string | null
    matric_no: string | null
    department: string | null
    faculty: string | null
    academic_level: string | null
  } | null
}

const APPLICATION_TONE: Record<TeacherApplication['status'], StatusTone> = {
  pending: 'pending',
  approved: 'success',
  rejected: 'danger',
  suspended: 'danger',
}

type ApplicationsReviewProps = {
  applications: ApplicationWithApplicant[]
}

export function ApplicationsReview({ applications }: ApplicationsReviewProps) {
  return (
    <section id="applications" aria-labelledby="applications-heading" className="scroll-mt-8 space-y-4">
      <div>
        <h2 id="applications-heading" className="text-2xl font-semibold">
          Teacher applications
        </h2>
        <p className="text-sm text-muted-foreground">Review new applications, or suspend an approved teacher.</p>
      </div>

      {applications.length === 0 ? (
        <p className="rounded-xl border border-dashed border-border p-6 text-center text-muted-foreground">
          No applications are waiting for review.
        </p>
      ) : (
        applications.map((application) => (
          <Card key={application.id}>
            <CardHeader>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <CardTitle>{application.applicant?.full_name || 'Unnamed applicant'}</CardTitle>
                  <CardDescription>
                    {application.applicant?.email ?? 'No email'}, Submitted {formatRecordedDate(application.created_at)}
                  </CardDescription>
                </div>
                <StatusBadge
                  label={APPLICATION_LABELS[application.status]}
                  tone={APPLICATION_TONE[application.status]}
                />
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <dl className="grid gap-3 text-sm sm:grid-cols-3">
                <div>
                  <dt className="text-muted-foreground">Matric</dt>
                  <dd>{application.applicant?.matric_no ?? 'Not provided'}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Department</dt>
                  <dd>{application.applicant?.department ?? 'Not provided'}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Level</dt>
                  <dd>{application.applicant?.academic_level ?? 'Not provided'}</dd>
                </div>
              </dl>
              <div className="space-y-1">
                <p className="text-sm font-medium">Motivation</p>
                <p className="text-sm whitespace-pre-line text-pretty text-muted-foreground">{application.motivation}</p>
              </div>
              {application.experience ? (
                <div className="space-y-1">
                  <p className="text-sm font-medium">Experience</p>
                  <p className="text-sm whitespace-pre-line text-pretty text-muted-foreground">
                    {application.experience}
                  </p>
                </div>
              ) : null}

              <form action={reviewTeacherApplicationAction} className="space-y-3 border-t border-border pt-4">
                <input type="hidden" name="application_id" value={application.id} />
                <div className="space-y-2">
                  <Label htmlFor={`${application.id}-note`}>Note to applicant (optional)</Label>
                  <Textarea id={`${application.id}-note`} name="review_note" rows={2} maxLength={1000} />
                </div>
                <div className="flex flex-wrap gap-2">
                  {application.status === 'pending' ? (
                    <>
                      <Button type="submit" name="decision" value="approved">
                        Approve as teacher
                      </Button>
                      <Button type="submit" name="decision" value="rejected" variant="outline">
                        Reject
                      </Button>
                    </>
                  ) : (
                    <Button type="submit" name="decision" value="suspended" variant="destructive">
                      Suspend teaching access
                    </Button>
                  )}
                </div>
              </form>
            </CardContent>
          </Card>
        ))
      )}
    </section>
  )
}
