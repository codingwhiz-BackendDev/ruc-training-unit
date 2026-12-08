import { saveAttendanceAction } from '@/app/teacher/actions'
import { SubmitButton } from '@/components/portal/submit-button'
import { ATTENDANCE_STATUSES, type AttendanceStatus } from '@/lib/portal/constants'
import { ATTENDANCE_LABELS } from '@/lib/portal/labels'
import { selectClassName } from '@/lib/portal/ui'

export type RosterStudent = {
  student_id: string
  student: { full_name: string; matric_no: string | null } | null
}

type AttendanceSheetProps = {
  classId: string
  sessionDate: string
  roster: RosterStudent[]
  marks: Record<string, AttendanceStatus>
}

export function AttendanceSheet({ classId, sessionDate, roster, marks }: AttendanceSheetProps) {
  return (
    <form action={saveAttendanceAction} className="space-y-6">
      <input type="hidden" name="class_id" value={classId} />
      <input type="hidden" name="session_date" value={sessionDate} />

      <div className="overflow-x-auto rounded-xl border border-border bg-card">
        <table className="w-full text-left text-sm">
          <caption className="sr-only">Attendance for the selected Sunday</caption>
          <thead className="border-b border-border text-muted-foreground">
            <tr>
              <th scope="col" className="px-4 py-3 font-medium">
                Student
              </th>
              <th scope="col" className="px-4 py-3 font-medium">
                Matric number
              </th>
              <th scope="col" className="px-4 py-3 font-medium">
                Status
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {roster.map((row) => {
              const name = row.student?.full_name || 'Unnamed student'
              return (
                <tr key={row.student_id}>
                  <td className="px-4 py-3 font-medium">{name}</td>
                  <td className="px-4 py-3 text-muted-foreground">{row.student?.matric_no ?? 'Not provided'}</td>
                  <td className="px-4 py-3">
                    <select
                      name={`status_${row.student_id}`}
                      defaultValue={marks[row.student_id] ?? ''}
                      aria-label={`Attendance for ${name}`}
                      className={selectClassName}
                    >
                      <option value="">Not recorded</option>
                      {ATTENDANCE_STATUSES.map((status) => (
                        <option key={status} value={status}>
                          {ATTENDANCE_LABELS[status]}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      <div className="flex justify-end">
        <SubmitButton pendingLabel="Saving...">Save attendance</SubmitButton>
      </div>
    </form>
  )
}
