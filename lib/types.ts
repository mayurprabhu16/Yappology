export interface Profile {
  id: string
  username: string
  avatar_url: string | null
  status: 'online' | 'offline' | 'away'
  last_seen: string
  created_at: string
}

export interface Message {
  id: string
  sender_id: string
  receiver_id: string
  content: string
  created_at: string
  read: boolean
}

export interface ConversationPreview {
  user: Profile
  lastMessage: Message | null
  unreadCount: number
}
