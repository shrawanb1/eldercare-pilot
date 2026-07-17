import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import VisitForm from './visit-form'
import VisitsHeader from './visits-header'

export default async function NewVisitPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const { data: visitor } = await supabase
    .from('visitors')
    .select('id, full_name')
    .eq('auth_user_id', user.id)
    .single()

  if (!visitor) {
    return (
      <div className="p-4 text-destructive bg-flagged-bg rounded-md border border-flagged-border m-4">
        Error: Visitor profile not found.
      </div>
    )
  }

  const { data: beneficiaries } = await supabase
    .from('beneficiaries')
    .select('id, full_name')
    .eq('assigned_visitor_id', visitor.id)

  if (!beneficiaries || beneficiaries.length === 0) {
    return (
      <div className="p-4 bg-card rounded-md shadow-sm border border-border m-4 text-center">
        <p className="text-muted-foreground">You are not assigned to any beneficiaries.</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <VisitsHeader />
      <main className="max-w-md mx-auto px-4 pb-8">
        <VisitForm beneficiaries={beneficiaries} visitorId={visitor.id} visitorName={visitor.full_name} />
      </main>
    </div>
  )
}
