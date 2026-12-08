'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { pathWithMessage } from '@/lib/portal/redirects'
import { requireRole } from '@/lib/portal/session'
import { createClient } from '@/lib/supabase/server'

const STUDENT_PATH = '/student'

export async function applyForTeacherAction(formData: FormData) {
  const profile = await requireRole('student')
  const motivation = String(formData.get('motivation') ?? '').trim()
  const experience = String(formData.get('experience') ?? '').trim()

  if (motivation.length < 20 || motivation.length > 2000) {
    redirect(pathWithMessage(STUDENT_PATH, { error: 'Your motivation should be between 20 and 2,000 characters.' }))
  }
  if (experience.length > 2000) {
    redirect(pathWithMessage(STUDENT_PATH, { error: 'Your experience should be 2,000 characters or fewer.' }))
  }

  const supabase = await createClient()
  const { error } = await supabase.from('teacher_applications').insert({
    applicant_id: profile.id,
    motivation,
    experience: experience || null,
  })
  if (error) {
    redirect(pathWithMessage(STUDENT_PATH, { error: 'Your application could not be submitted. You may have applied already.' }))
  }

  revalidatePath(STUDENT_PATH)
  redirect(pathWithMessage(STUDENT_PATH, { notice: 'Application submitted. The Training Department will review it.' }))
}
