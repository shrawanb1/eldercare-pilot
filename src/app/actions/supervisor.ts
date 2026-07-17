'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function resolveFlag(visitId: string) {
  const supabase = await createClient()

  const { error } = await supabase.rpc('resolve_visit_flag', { visit_id: visitId })

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/supervisor')
  return { success: true }
}
