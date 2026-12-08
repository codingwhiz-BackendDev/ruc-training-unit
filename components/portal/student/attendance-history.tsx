import { StatusBadge, type StatusTone } from '@/components/portal/status-badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { formatSessionDate } from '@/lib/portal/format'
import { ATTENDANCE_LABELS } from '@/lib/portal/labels'
import type { AttendanceStatus } from '@/lib/portal/constants'
import type { AttendanceRecord } from '@/lib/portal/types'

const ATTENDANCE_TONE: Record<AttendanceStatus, StatusTone> = {
  present: 'success',
  late: 'pending',
  absent: 'danger',
}

type AttendanceHistoryProps = {
  records: AttendanceRecord[]
}

export function AttendanceHistory({ records }: AttendanceHistoryProps) {
  const attendedCount = records.filter((record) => record.status !== 'absent').length
  const attendanceRate = records.length > 0 ? Math.round((attendedCount / records.length) * 100) : null

  return (
    <Card>
      <CardHeader>
        <CardTitle>Attendance</CardTitle>
        <CardDescription>
          {attendanceRate === null
            ? 'No Sunday sessions have been recorded yet.'
            : `${attendanceRate}% attended across your last ${records.length} recorded sessions.`}
        </CardDescription>
      </CardHeader>
      {records.length > 0 ? (
        <CardContent>
          <ul className="divide-y divide-border">
            {records.map((record) => (
              <li key={record.id} className="flex items-center justify-between gap-4 py-3">
                <span className="text-sm">{formatSessionDate(record.session_date)}</span>
                <StatusBadge label={ATTENDANCE_LABELS[record.status]} tone={ATTENDANCE_TONE[record.status]} />
              </li>
            ))}
          </ul>
        </CardContent>
      ) : null}
    </Card>
  )
}
