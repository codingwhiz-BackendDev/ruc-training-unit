import { AnnouncementsList } from '@/components/portal/announcements-list'
import { NotificationsPanel } from '@/components/portal/notifications-panel'
import { Notice } from '@/components/portal/notice'
import { AllocationPanel } from '@/components/portal/student/allocation-panel'
import { AttendanceHistory } from '@/components/portal/student/attendance-history'
import { TeacherApplicationPanel } from '@/components/portal/student/teacher-application-panel'
import { requireRole } from '@/lib/portal/session'
import type {
  Announcement,
  AttendanceRecord,
  ClassRow,
  Enrollment,
  NotificationRow,
  Profile,
  TeacherApplication,
} from '@/lib/portal/types'
import { createClient } from '@/lib/supabase/server'

export const metadata = { title: 'My dashboard | Training Portal' }

type StudentPageProps = {
  searchParams: Promise<{ notice?: string; error?: string }>
}

export default async function StudentPage({ searchParams }: StudentPageProps) {
  const profile = await requireRole('student')
  const { notice, error } = await searchParams
  const supabase = await createClient()

  const [enrollmentResult, attendanceResult, notificationsResult, announcementsResult, applicationResult] =
    await Promise.all([
      supabase.from('enrollments').select('*').eq('student_id', profile.id).maybeSingle(),
      supabase
        .from('attendance')
        .select('*')
        .eq('student_id', profile.id)
        .order('session_date', { ascending: false })
        .limit(12),
      supabase
        .from('notifications')
        .select('*')
        .eq('user_id', profile.id)
        .order('created_at', { ascending: false })
        .limit(8),
      supabase.from('announcements').select('*').order('created_at', { ascending: false }).limit(5),
      supabase.from('teacher_applications').select('*').eq('applicant_id', profile.id).maybeSingle(),
    ])

  const enrollment = enrollmentResult.data as Enrollment | null
  let classRow: ClassRow | null = null
  let teachers: Pick<Profile, 'id' | 'full_name'>[] = []

  if (enrollment?.class_id) {
    const { data: classData } = await supabase
      .from('classes')
      .select('*')
      .eq('id', enrollment.class_id)
      .maybeSingle()
    classRow = classData as ClassRow | null

    const teacherIds = [classRow?.head_teacher_id, classRow?.assistant_teacher_id].filter(
      (id): id is string => Boolean(id),
    )
    if (teacherIds.length > 0) {
      const { data: teacherData } = await supabase.from('profiles').select('id, full_name').in('id', teacherIds)
      teachers = (teacherData ?? []) as Pick<Profile, 'id' | 'full_name'>[]
    }
  }

  const attendance = (attendanceResult.data ?? []) as AttendanceRecord[]
  const notifications = (notificationsResult.data ?? []) as NotificationRow[]
  const announcements = (announcementsResult.data ?? []) as Announcement[]
  const application = applicationResult.data as TeacherApplication | null

  return (
    <div className="space-y-8">
      <header className="space-y-2">
        <p className="text-sm text-muted-foreground">Student dashboard</p>
        <h1 className="text-4xl font-semibold">{profile.full_name || 'Welcome'}</h1>
      </header>

      <Notice notice={notice} error={error} />

      <div className="grid gap-8 lg:grid-cols-3">
        <div className="space-y-8 lg:col-span-2">
          <AllocationPanel enrollment={enrollment} classRow={classRow} teachers={teachers} />
          <AttendanceHistory records={attendance} />
        </div>
        <aside className="space-y-8">
          <NotificationsPanel notifications={notifications} />
          <TeacherApplicationPanel application={application} />
          <AnnouncementsList announcements={announcements} />
        </aside>
      </div>
    </div>
  )
}
