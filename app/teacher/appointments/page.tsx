import { Notice } from '@/components/portal/notice'
import { AppointmentList, type AssignmentWithClass } from '@/components/portal/teacher/appointment-list'
import { AppointmentRequestForm } from '@/components/portal/teacher/appointment-request-form'
import { requireRole } from '@/lib/portal/session'
import type { ClassRow } from '@/lib/portal/types'
import { createClient } from '@/lib/supabase/server'

export const metadata = { title: 'Appointments | Training Portal' }

type AppointmentsPageProps = {
  searchParams: Promise<{ notice?: string; error?: string }>
}

export default async function AppointmentsPage({ searchParams }: AppointmentsPageProps) {
  const profile = await requireRole('teacher')
  const { notice, error } = await searchParams
  const supabase = await createClient()

  const [classesResult, assignmentsResult] = await Promise.all([
    supabase.from('classes').select('*').eq('is_active', true).order('programme_id').order('name'),
    supabase
      .from('teacher_assignments')
      .select('*, class:classes!class_id(name, programme_id)')
      .eq('teacher_id', profile.id)
      .order('created_at', { ascending: false }),
  ])

  const classes = (classesResult.data ?? []) as ClassRow[]
  const assignments = (assignmentsResult.data ?? []) as unknown as AssignmentWithClass[]

  return (
    <div className="space-y-8">
      <header className="space-y-2">
        <h1 className="text-4xl font-semibold">Teaching appointments</h1>
        <p className="max-w-2xl text-pretty text-muted-foreground">
          Request to serve as Head or Assistant Teacher for a class. Approved appointments appear on your teaching
          dashboard.
        </p>
      </header>

      <Notice notice={notice} error={error} />

      <div className="grid gap-8 lg:grid-cols-2">
        <AppointmentRequestForm classes={classes} />
        <AppointmentList assignments={assignments} />
      </div>
    </div>
  )
}
