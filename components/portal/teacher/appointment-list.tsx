import { StatusBadge, type StatusTone } from '@/components/portal/status-badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import type { ProgrammeId } from '@/lib/portal/constants'
import { APPOINTMENT_ROLE_LABELS, ASSIGNMENT_LABELS } from '@/lib/portal/labels'
import type { TeacherAssignment } from '@/lib/portal/types'

export type AssignmentWithClass = TeacherAssignment & {
  class: { name: string; programme_id: ProgrammeId } | null
}

const ASSIGNMENT_TONE: Record<TeacherAssignment['status'], StatusTone> = {
  pending: 'pending',
  approved: 'success',
  rejected: 'danger',
  replaced: 'neutral',
}

type AppointmentListProps = {
  assignments: AssignmentWithClass[]
}

export function AppointmentList({ assignments }: AppointmentListProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Appointment requests</CardTitle>
        <CardDescription>Your requests and their review status.</CardDescription>
      </CardHeader>
      <CardContent>
        {assignments.length === 0 ? (
          <p className="text-sm text-muted-foreground">You have not requested an appointment yet.</p>
        ) : (
          <ul className="divide-y divide-border">
            {assignments.map((assignment) => (
              <li key={assignment.id} className="space-y-2 py-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-medium">
                    {assignment.class?.name ?? 'Class'}, {APPOINTMENT_ROLE_LABELS[assignment.appointment_role]}
                  </p>
                  <StatusBadge
                    label={ASSIGNMENT_LABELS[assignment.status]}
                    tone={ASSIGNMENT_TONE[assignment.status]}
                  />
                </div>
                {assignment.review_note ? (
                  <p className="text-sm text-pretty text-muted-foreground">{assignment.review_note}</p>
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  )
}
