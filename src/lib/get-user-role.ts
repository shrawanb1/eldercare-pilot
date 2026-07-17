import type { SupabaseClient } from '@supabase/supabase-js'

export type UserRole = {
  role: 'family' | 'visitor' | 'supervisor'
  profileId: string
  userId: string
}

/**
 * Determines whether the authenticated user is a family or a visitor
 * by querying the families and visitors tables. Returns null if the
 * user is not authenticated or has no profile in either table.
 */
export async function getUserRole(
  supabase: SupabaseClient
): Promise<UserRole | null> {
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return null

  // Check families first (most common login for the pilot)
  const { data: family } = await supabase
    .from('families')
    .select('id')
    .eq('auth_user_id', user.id)
    .single()

  if (family) {
    return { role: 'family', profileId: family.id, userId: user.id }
  }

  // Then check visitors
  const { data: visitor } = await supabase
    .from('visitors')
    .select('id')
    .eq('auth_user_id', user.id)
    .single()

  if (visitor) {
    return { role: 'visitor', profileId: visitor.id, userId: user.id }
  }

  // Then check supervisors
  const { data: supervisor } = await supabase
    .from('supervisors')
    .select('id')
    .eq('auth_user_id', user.id)
    .single()

  if (supervisor) {
    return { role: 'supervisor', profileId: supervisor.id, userId: user.id }
  }

  return null
}
