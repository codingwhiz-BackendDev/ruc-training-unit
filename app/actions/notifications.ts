'use server'

import { revalidatePath } from 'next/cache'
import { getCurrentProfile } from '@/lib/portal/session'
import { createClient } from '@/lib/supabase/server'

export async function markNotificationsReadAction() {
  const profile = await getCurrentProfile()
  if (!profile) return

  const supabase = await createClient()
  await supabase
    .from('notifications')
    .update({ read_at: new Date().toISOString() })
    .eq('user_id', profile.id)
    .is('read_at', null)

  revalidatePath('/student')
  revalidatePath('/teacher')
}
