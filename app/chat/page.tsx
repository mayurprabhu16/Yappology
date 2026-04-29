import { MessageSquare } from 'lucide-react'

export default function ChatIndexPage() {
  return (
    <div className="flex-1 flex flex-col items-center justify-center text-center p-8 bg-bg-primary">
      <div className="w-20 h-20 rounded-2xl bg-accent-muted border border-accent/20 flex items-center justify-center mb-5">
        <MessageSquare className="w-10 h-10 text-accent-light" />
      </div>
      <h2 className="text-xl font-semibold text-slate-200 mb-2">Select a conversation</h2>
      <p className="text-slate-500 text-sm max-w-xs">
        Choose someone from the sidebar to start chatting. Your messages are delivered instantly.
      </p>
    </div>
  )
}
