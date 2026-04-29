import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Sidebar from '@/components/chat/Sidebar'

export default async function ChatLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: currentProfile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  if (!currentProfile) redirect('/login')

  // Update status to online
  await supabase
    .from('profiles')
    .update({ status: 'online', last_seen: new Date().toISOString() })
    .eq('id', user.id)

  return (
    <div className="flex h-screen bg-bg-primary overflow-hidden">
      <Sidebar currentUser={currentProfile} />
      <main className="flex-1 flex flex-col min-w-0">{children}</main>
    </div>
  )
}
