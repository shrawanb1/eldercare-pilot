import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import DashboardContent from './dashboard-content'

export default async function DashboardPage() {
  const supabase = await createClient()

  // Middleware ensures we are authenticated and are a family,
  // but we fetch the profile just to be sure and to get the family ID
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const { data: family } = await supabase
    .from('families')
    .select('*')
    .eq('auth_user_id', user.id)
    .single()

  if (!family) {
    return (
      <div className="p-4 text-destructive bg-flagged-bg rounded-md border border-flagged-border">
        Error: Family profile not found.
      </div>
    )
  }

  // Get the beneficiary
  const { data: beneficiary } = await supabase
    .from('beneficiaries')
    .select('*, visitors(full_name, qualification_tier)')
    .eq('family_id', family.id)
    .single()

  if (!beneficiary) {
    return (
      <div className="p-4 bg-card rounded-md shadow-sm border border-border">
        <p className="text-muted-foreground">No beneficiary found for your family.</p>
      </div>
    )
  }

  // Get visits
  const { data: visits } = await supabase
    .from('visits')
    .select('*')
    .eq('beneficiary_id', beneficiary.id)
    .order('visited_at', { ascending: false })

  return (
    <DashboardContent
      family={family}
      beneficiary={beneficiary}
      visits={visits || []}
    />
  )
}
