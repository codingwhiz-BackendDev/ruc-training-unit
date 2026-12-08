import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { ROLE_HOME, type Role } from './constants'
import type { Profile } from './types'

export async function getCurrentProfile(): Promise<Profile | null> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return null

  const { data } = await supabase.from('profiles').select('*').eq('id', user.id).maybeSingle()
  return data as Profile | null
}

export async function requireRole(role: Role): Promise<Profile> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')

  const { data } = await supabase.from('profiles').select('*').eq('id', user.id).maybeSingle()
  const profile = data as Profile | null
  if (!profile) redirect('/auth/error')
  if (profile.role !== role) redirect(ROLE_HOME[profile.role])

  return profile
}
