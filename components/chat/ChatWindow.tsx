'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import type { Profile, Message } from '@/lib/types'
import Avatar from '@/components/ui/Avatar'
import { cn, formatMessageTime, formatDateSeparator, isSameDay } from '@/lib/utils'
import { ArrowLeft, Send, Smile } from 'lucide-react'

interface Props {
  currentUser: Profile
  otherUser: Profile
  initialMessages: Message[]
}

const TYPING_TIMEOUT = 3000
const TYPING_CHANNEL = (uid1: string, uid2: string) =>
  `typing:${[uid1, uid2].sort().join('-')}`

export default function ChatWindow({ currentUser, otherUser, initialMessages }: Props) {
  const supabase = createClient()
  const [messages, setMessages] = useState<Message[]>(initialMessages)
  const [input, setInput] = useState('')
  const [sending, setSending] = useState(false)
  const [otherTyping, setOtherTyping] = useState(false)
  const [otherUser_, setOtherUser_] = useState<Profile>(otherUser)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout>>()
  const typingChannelRef = useRef<ReturnType<typeof supabase.channel>>()

  const scrollToBottom = useCallback((behavior: ScrollBehavior = 'smooth') => {
    messagesEndRef.current?.scrollIntoView({ behavior })
  }, [])

  useEffect(() => {
    scrollToBottom('instant')
    inputRef.current?.focus()
  }, [otherUser.id, scrollToBottom])

  useEffect(() => {
    scrollToBottom()
  }, [messages, otherTyping, scrollToBottom])

  // Real-time: new messages
  useEffect(() => {
    const channel = supabase
      .channel(`messages:${[currentUser.id, otherUser.id].sort().join('-')}`)
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'messages',
      }, (payload) => {
        const msg = payload.new as Message
        const isRelevant =
          (msg.sender_id === currentUser.id && msg.receiver_id === otherUser.id) ||
          (msg.sender_id === otherUser.id && msg.receiver_id === currentUser.id)

        if (isRelevant) {
          setMessages(prev => {
            if (prev.some(m => m.id === msg.id)) return prev
            return [...prev, msg]
          })

          // Mark as read if we're the receiver
          if (msg.receiver_id === currentUser.id) {
            supabase.from('messages').update({ read: true }).eq('id', msg.id)
          }
        }
      })
      .subscribe()

    return () => { supabase.removeChannel(channel) }
  }, [currentUser.id, otherUser.id, supabase])

  // Real-time: other user's profile (online status)
  useEffect(() => {
    const channel = supabase
      .channel(`profile:${otherUser.id}`)
      .on('postgres_changes', {
        event: 'UPDATE',
        schema: 'public',
        table: 'profiles',
        filter: `id=eq.${otherUser.id}`,
      }, (payload) => {
        setOtherUser_(payload.new as Profile)
      })
      .subscribe()

    return () => { supabase.removeChannel(channel) }
  }, [otherUser.id, supabase])

  // Typing indicator via broadcast
  useEffect(() => {
    const channelName = TYPING_CHANNEL(currentUser.id, otherUser.id)
    const channel = supabase
      .channel(channelName + '-recv')
      .on('broadcast', { event: 'typing' }, (payload) => {
        if (payload.payload?.userId === otherUser.id) {
          setOtherTyping(true)
          clearTimeout(typingTimeoutRef.current)
          typingTimeoutRef.current = setTimeout(() => setOtherTyping(false), TYPING_TIMEOUT)
        }
      })
      .subscribe()

    typingChannelRef.current = supabase.channel(channelName + '-send').subscribe()

    return () => {
      clearTimeout(typingTimeoutRef.current)
      supabase.removeChannel(channel)
      if (typingChannelRef.current) supabase.removeChannel(typingChannelRef.current)
    }
  }, [currentUser.id, otherUser.id, supabase])

  function handleInputChange(e: React.ChangeEvent<HTMLTextAreaElement>) {
    setInput(e.target.value)

    // Broadcast typing
    if (typingChannelRef.current) {
      typingChannelRef.current.send({
        type: 'broadcast',
        event: 'typing',
        payload: { userId: currentUser.id },
      })
    }

    // Auto-resize textarea
    e.target.style.height = 'auto'
    e.target.style.height = Math.min(e.target.scrollHeight, 120) + 'px'
  }

  async function sendMessage() {
    const content = input.trim()
    if (!content || sending) return

    setInput('')
    setSending(true)
    if (inputRef.current) {
      inputRef.current.style.height = 'auto'
    }

    const { error } = await supabase.from('messages').insert({
      sender_id: currentUser.id,
      receiver_id: otherUser.id,
      content,
    })

    if (error) console.error('Failed to send:', error)
    setSending(false)
    inputRef.current?.focus()
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  const isOnline = otherUser_.status === 'online'

  return (
    <div className="flex flex-col h-full bg-bg-primary">
      {/* Header */}
      <div className="flex items-center gap-3 px-4 py-3 bg-bg-secondary border-b border-border-subtle flex-shrink-0">
        <Link
          href="/chat"
          className="sm:hidden text-slate-500 hover:text-slate-300 transition-colors p-1 -ml-1 rounded-lg hover:bg-bg-hover"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>

        <Avatar
          username={otherUser_.username}
          avatarUrl={otherUser_.avatar_url}
          size="sm"
          isOnline={isOnline}
        />

        <div className="flex-1 min-w-0">
          <h2 className="text-sm font-semibold text-slate-100 truncate">{otherUser_.username}</h2>
          <p className={cn('text-xs', isOnline ? 'text-online' : 'text-slate-500')}>
            {otherTyping
              ? 'yapping…'
              : isOnline
              ? 'Active now'
              : `Last seen ${formatMessageTime(otherUser_.last_seen)}`}
          </p>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-1 messages-container">
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center py-12">
            <Avatar username={otherUser_.username} avatarUrl={otherUser_.avatar_url} size="lg" className="mb-4" />
            <p className="text-slate-300 font-medium">{otherUser_.username}</p>
            <p className="text-slate-600 text-sm mt-1">
              This is the beginning of your conversation.
            </p>
          </div>
        ) : (
          messages.map((msg, idx) => {
            const isMine = msg.sender_id === currentUser.id
            const prev = messages[idx - 1]
            const showDateSep = !prev || !isSameDay(prev.created_at, msg.created_at)
            const prevIsSame = prev && prev.sender_id === msg.sender_id && !showDateSep

            return (
              <div key={msg.id}>
                {showDateSep && (
                  <div className="flex items-center gap-3 my-4">
                    <div className="flex-1 h-px bg-border-subtle" />
                    <span className="text-[10px] text-slate-600 font-medium px-2">
                      {formatDateSeparator(msg.created_at)}
                    </span>
                    <div className="flex-1 h-px bg-border-subtle" />
                  </div>
                )}

                <div
                  className={cn(
                    'flex items-end gap-2 message-bubble',
                    isMine ? 'justify-end' : 'justify-start',
                    prevIsSame ? 'mt-0.5' : 'mt-3'
                  )}
                >
                  {!isMine && !prevIsSame && (
                    <Avatar
                      username={otherUser_.username}
                      avatarUrl={otherUser_.avatar_url}
                      size="xs"
                      className="mb-0.5"
                    />
                  )}
                  {!isMine && prevIsSame && <div className="w-7 flex-shrink-0" />}

                  <div className={cn('group flex flex-col', isMine ? 'items-end' : 'items-start')}>
                    <div
                      className={cn(
                        'relative px-3.5 py-2 rounded-2xl max-w-xs sm:max-w-sm lg:max-w-md shadow-message',
                        isMine
                          ? 'bg-gradient-to-br from-accent to-violet-600 text-white rounded-br-sm'
                          : 'bg-bg-tertiary text-slate-100 rounded-bl-sm border border-border-subtle'
                      )}
                    >
                      <p className="text-sm leading-relaxed whitespace-pre-wrap break-words">{msg.content}</p>
                    </div>
                    <span className="text-[10px] text-slate-700 mt-1 px-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      {formatMessageTime(msg.created_at)}
                      {isMine && (
                        <span className="ml-1 text-slate-700">
                          {msg.read ? '✓✓' : '✓'}
                        </span>
                      )}
                    </span>
                  </div>
                </div>
              </div>
            )
          })
        )}

        {/* Yapping face typing indicator */}
        {otherTyping && (
          <div className="flex items-end gap-2 mt-3 message-bubble">
            <Avatar
              username={otherUser_.username}
              avatarUrl={otherUser_.avatar_url}
              size="xs"
              className="mb-0.5"
            />
            <div className="bg-bg-tertiary border border-border-subtle rounded-2xl rounded-bl-sm px-3.5 py-2.5 flex items-center gap-2.5">
              {/* Animated yapping face */}
              <div
                className="yapping-head flex-shrink-0 rounded-full bg-gradient-to-br from-violet-400 to-purple-600 flex flex-col items-center justify-center"
                style={{ width: 28, height: 28, gap: 3 }}
              >
                {/* Eyes */}
                <div className="flex" style={{ gap: 5 }}>
                  <div
                    className="yap-eye rounded-full bg-white"
                    style={{ width: 4, height: 4 }}
                  />
                  <div
                    className="yap-eye-right rounded-full bg-white"
                    style={{ width: 4, height: 4 }}
                  />
                </div>
                {/* Mouth */}
                <div
                  className="talking-mouth bg-white"
                  style={{ width: 12, height: 7, borderRadius: '3px 3px 5px 5px' }}
                />
              </div>
              <span className="text-xs text-slate-400 italic select-none">yapping…</span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="px-4 py-3 bg-bg-secondary border-t border-border-subtle flex-shrink-0">
        <div className="flex items-end gap-2">
          <div className="flex-1 relative bg-bg-tertiary border border-border-subtle rounded-2xl focus-within:border-accent/50 transition-colors">
            <textarea
              ref={inputRef}
              value={input}
              onChange={handleInputChange}
              onKeyDown={handleKeyDown}
              placeholder={`Message ${otherUser_.username}…`}
              rows={1}
              className="w-full bg-transparent text-sm text-slate-100 placeholder-slate-600 px-4 py-3 pr-10 resize-none focus:outline-none leading-relaxed"
              style={{ maxHeight: '120px' }}
            />
            <button className="absolute right-3 bottom-3 text-slate-600 hover:text-slate-400 transition-colors">
              <Smile className="w-4 h-4" />
            </button>
          </div>

          <button
            onClick={sendMessage}
            disabled={!input.trim() || sending}
            className={cn(
              'flex-shrink-0 w-10 h-10 rounded-xl flex items-center justify-center transition-all',
              input.trim()
                ? 'bg-accent hover:bg-accent-hover text-white shadow-glow-sm hover:shadow-glow-purple hover:scale-105 active:scale-95'
                : 'bg-bg-tertiary text-slate-600 cursor-not-allowed'
            )}
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
        <p className="text-[10px] text-slate-700 mt-1.5 ml-1">
          Enter to send · Shift+Enter for new line
        </p>
      </div>
    </div>
  )
}
