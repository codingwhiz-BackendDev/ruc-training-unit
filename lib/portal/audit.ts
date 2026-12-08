import type { createClient } from '@/lib/supabase/server'

type PortalSupabase = Awaited<ReturnType<typeof createClient>>

export async function recordAuditLog(
  supabase: PortalSupabase,
  actorId: string,
  entry: { action: string; entity: string; entityId?: string | null; details?: Record<string, unknown> },
) {
  const { error } = await supabase.from('audit_logs').insert({
    actor_id: actorId,
    action: entry.action,
    entity: entry.entity,
    entity_id: entry.entityId ?? null,
    details: entry.details ?? {},
  })
  if (error) throw new Error('The change was saved, but its audit entry could not be recorded.')
}
