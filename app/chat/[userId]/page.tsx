import { createClient } from '@/lib/supabase/server'
import { redirect, notFound } from 'next/navigation'
import ChatWindow from '@/components/chat/ChatWindow'

interface Props {
  params: Promise<{ userId: string }>
}

export default async function ChatPage({ params }: Props) {
  const { userId } = await params
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  if (userId === user.id) redirect('/chat')

  const [{ data: currentProfile }, { data: otherProfile }] = await Promise.all([
    supabase.from('profiles').select('*').eq('id', user.id).single(),
    supabase.from('profiles').select('*').eq('id', userId).single(),
  ])

  if (!currentProfile || !otherProfile) notFound()

  // Fetch initial messages
  const { data: initialMessages } = await supabase
    .from('messages')
    .select('*')
    .or(
      `and(sender_id.eq.${user.id},receiver_id.eq.${userId}),` +
      `and(sender_id.eq.${userId},receiver_id.eq.${user.id})`
    )
    .order('created_at', { ascending: true })
    .limit(100)

  // Mark received messages as read
  await supabase
    .from('messages')
    .update({ read: true })
    .eq('receiver_id', user.id)
    .eq('sender_id', userId)
    .eq('read', false)

  return (
    <ChatWindow
      currentUser={currentProfile}
      otherUser={otherProfile}
      initialMessages={initialMessages ?? []}
    />
  )
}
