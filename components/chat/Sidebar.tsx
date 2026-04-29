'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import type { Profile, Message } from '@/lib/types'
import Avatar from '@/components/ui/Avatar'
import { cn, formatLastSeen } from '@/lib/utils'
import { MessageSquare, Search, LogOut, X } from 'lucide-react'

interface Props {
  currentUser: Profile
}

interface UserWithMeta extends Profile {
  lastMessage: Message | null
  unreadCount: number
}

export default function Sidebar({ currentUser }: Props) {
  const router = useRouter()
  const pathname = usePathname()
  const supabase = createClient()

  const [users, setUsers] = useState<UserWithMeta[]>([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [loggingOut, setLoggingOut] = useState(false)

  const loadUsers = useCallback(async () => {
    const { data: profiles } = await supabase
      .from('profiles')
      .select('*')
      .neq('id', currentUser.id)
      .order('username')

    if (!profiles) return

    // Fetch last messages and unread counts for each user
    const enriched = await Promise.all(
      profiles.map(async (profile) => {
        const [{ data: msgs }, { count }] = await Promise.all([
          supabase
            .from('messages')
            .select('*')
            .or(
              `and(sender_id.eq.${currentUser.id},receiver_id.eq.${profile.id}),` +
              `and(sender_id.eq.${profile.id},receiver_id.eq.${currentUser.id})`
            )
            .order('created_at', { ascending: false })
            .limit(1),
          supabase
            .from('messages')
            .select('*', { count: 'exact', head: true })
            .eq('sender_id', profile.id)
            .eq('receiver_id', currentUser.id)
            .eq('read', false),
        ])

        return {
          ...profile,
          lastMessage: msgs?.[0] ?? null,
          unreadCount: count ?? 0,
        } as UserWithMeta
      })
    )

    // Sort by last message time, then alphabetically
    enriched.sort((a, b) => {
      if (a.lastMessage && b.lastMessage) {
        return new Date(b.lastMessage.created_at).getTime() -
               new Date(a.lastMessage.created_at).getTime()
      }
      if (a.lastMessage) return -1
      if (b.lastMessage) return 1
      return a.username.localeCompare(b.username)
    })

    setUsers(enriched)
    setLoading(false)
  }, [currentUser.id, supabase])

  useEffect(() => {
    loadUsers()
  }, [loadUsers])

  // Real-time: update sidebar on new messages and profile status changes
  useEffect(() => {
    const channel = supabase
      .channel('sidebar-realtime')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages' },
        () => loadUsers()
      )
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'profiles' },
        (payload) => {
          setUsers(prev =>
            prev.map(u => u.id === payload.new.id ? { ...u, ...payload.new } : u)
          )
        }
      )
      .subscribe()

    return () => { supabase.removeChannel(channel) }
  }, [supabase, loadUsers])

  async function handleLogout() {
    setLoggingOut(true)
    await supabase.from('profiles').update({ status: 'offline', last_seen: new Date().toISOString() }).eq('id', currentUser.id)
    await supabase.auth.signOut()
    router.push('/login')
    router.refresh()
  }

  const filtered = users.filter(u =>
    u.username.toLowerCase().includes(search.toLowerCase())
  )

  const activeUserId = pathname.startsWith('/chat/') ? pathname.split('/chat/')[1] : null

  return (
    <aside className="w-72 flex flex-col bg-bg-secondary border-r border-border-subtle flex-shrink-0">
      {/* Header */}
      <div className="px-4 pt-4 pb-3 border-b border-border-subtle">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-violet-500 to-purple-700 flex items-center justify-center">
              <MessageSquare className="w-3.5 h-3.5 text-white" />
            </div>
            <span className="font-bold text-slate-100">Yappology</span>
          </div>
          <span className="text-xs text-slate-500 bg-bg-tertiary px-2 py-0.5 rounded-full">
            {users.filter(u => u.status === 'online').length} online
          </span>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search people..."
            className="w-full bg-bg-tertiary border border-border-subtle rounded-lg pl-8 pr-8 py-2 text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-accent/40 transition-colors"
          />
          {search && (
            <button onClick={() => setSearch('')} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300">
              <X className="w-3 h-3" />
            </button>
          )}
        </div>
      </div>

      {/* User list */}
      <div className="flex-1 overflow-y-auto py-1">
        {loading ? (
          Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="flex items-center gap-3 px-3 py-3 mx-1 rounded-xl">
              <div className="w-9 h-9 rounded-full skeleton flex-shrink-0" />
              <div className="flex-1 space-y-1.5">
                <div className="h-3 skeleton rounded w-24" />
                <div className="h-2.5 skeleton rounded w-36" />
              </div>
            </div>
          ))
        ) : filtered.length === 0 ? (
          <div className="text-center text-slate-600 text-sm py-12 px-4">
            {search ? 'No users match your search' : 'No other users yet'}
          </div>
        ) : (
          filtered.map((user) => {
            const isActive = activeUserId === user.id
            const isOnline = user.status === 'online'
            const lastMsg = user.lastMessage

            return (
              <Link
                key={user.id}
                href={`/chat/${user.id}`}
                className={cn(
                  'flex items-center gap-3 px-3 py-2.5 mx-1 rounded-xl transition-all group',
                  isActive
                    ? 'bg-accent-muted border border-accent/20'
                    : 'hover:bg-bg-hover'
                )}
              >
                <Avatar
                  username={user.username}
                  avatarUrl={user.avatar_url}
                  size="sm"
                  isOnline={isOnline}
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <span className={cn(
                      'text-sm font-medium truncate',
                      isActive ? 'text-accent-light' : 'text-slate-200'
                    )}>
                      {user.username}
                    </span>
                    {lastMsg && (
                      <span className="text-xs text-slate-600 flex-shrink-0 ml-1">
                        {formatLastSeen(lastMsg.created_at)}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center justify-between mt-0.5">
                    <p className={cn(
                      'text-xs truncate',
                      user.unreadCount > 0 ? 'text-slate-300 font-medium' : 'text-slate-600'
                    )}>
                      {lastMsg
                        ? (lastMsg.sender_id === currentUser.id ? 'You: ' : '') + lastMsg.content
                        : isOnline ? 'Online now' : 'Say hello!'
                      }
                    </p>
                    {user.unreadCount > 0 && (
                      <span className="ml-1.5 flex-shrink-0 min-w-[18px] h-[18px] bg-accent text-white text-[10px] font-bold rounded-full flex items-center justify-center px-1">
                        {user.unreadCount > 99 ? '99+' : user.unreadCount}
                      </span>
                    )}
                  </div>
                </div>
              </Link>
            )
          })
        )}
      </div>

      {/* Current user + logout */}
      <div className="p-3 border-t border-border-subtle">
        <div className="flex items-center gap-2.5 rounded-xl px-2 py-2 hover:bg-bg-hover transition-colors group">
          <Avatar
            username={currentUser.username}
            avatarUrl={currentUser.avatar_url}
            size="sm"
            isOnline
          />
          <div className="flex-1 min-w-0">
            <p className="text-xs font-medium text-slate-300 truncate">{currentUser.username}</p>
            <p className="text-[10px] text-online">● Online</p>
          </div>
          <button
            onClick={handleLogout}
            disabled={loggingOut}
            title="Sign out"
            className="text-slate-600 hover:text-rose-400 transition-colors p-1 rounded-lg hover:bg-rose-950/30"
          >
            <LogOut className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </aside>
  )
}
