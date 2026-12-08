import type { AttendanceStatus } from './constants'

export const ATTENDANCE_LABELS: Record<AttendanceStatus, string> = {
  present: 'Present',
  late: 'Late',
  absent: 'Absent',
}

export const APPLICATION_LABELS = {
  pending: 'Under review',
  approved: 'Approved',
  rejected: 'Not approved',
  suspended: 'Suspended',
} as const

export const ASSIGNMENT_LABELS = {
  pending: 'Awaiting review',
  approved: 'Approved',
  rejected: 'Not approved',
  replaced: 'Replaced',
} as const

export const APPOINTMENT_ROLE_LABELS = {
  head: 'Head Teacher',
  assistant: 'Assistant Teacher',
} as const
