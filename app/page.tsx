import Link from 'next/link'
import { MessageSquare, Zap, Shield, Users } from 'lucide-react'

export default function LandingPage() {
  return (
    <div className="relative min-h-screen bg-bg-primary overflow-hidden flex flex-col">
      {/* Background orbs */}
      <div className="orb w-96 h-96 bg-purple-600 top-[-100px] left-[-100px]" />
      <div className="orb w-80 h-80 bg-cyan-500 bottom-[-80px] right-[-80px]" />
      <div className="orb w-64 h-64 bg-violet-800 top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />

      {/* Nav */}
      <nav className="relative z-10 flex items-center justify-between px-6 py-5 max-w-6xl mx-auto w-full">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-purple-700 flex items-center justify-center shadow-glow-sm">
            <MessageSquare className="w-4 h-4 text-white" />
          </div>
          <span className="font-bold text-lg tracking-tight">Yappology</span>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/login"
            className="text-sm text-slate-400 hover:text-white transition-colors px-4 py-2 rounded-lg hover:bg-bg-hover"
          >
            Sign in
          </Link>
          <Link
            href="/signup"
            className="text-sm font-medium bg-accent hover:bg-accent-hover text-white px-4 py-2 rounded-lg transition-all shadow-glow-sm hover:shadow-glow-purple"
          >
            Get started
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center text-center px-6 py-20">
        <div className="inline-flex items-center gap-2 bg-accent-muted border border-accent/30 text-accent-light text-xs font-medium px-3 py-1.5 rounded-full mb-6">
          <Zap className="w-3 h-3" />
          Real-time messaging
        </div>

        <h1 className="text-5xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight mb-6 leading-none">
          Chat with anyone,{' '}
          <span className="gradient-text">instantly</span>
        </h1>

        <p className="text-slate-400 text-lg sm:text-xl max-w-xl mb-10 leading-relaxed">
          Connect with registered members, yap in real time, and stay in touch —
          all in one beautifully minimal space.
        </p>

        <div className="flex flex-col sm:flex-row gap-3 mb-20">
          <Link
            href="/signup"
            className="px-8 py-3.5 bg-accent hover:bg-accent-hover text-white font-semibold rounded-xl transition-all shadow-glow-purple hover:scale-105 active:scale-95"
          >
            Create free account
          </Link>
          <Link
            href="/login"
            className="px-8 py-3.5 bg-bg-tertiary hover:bg-bg-hover border border-border-subtle text-slate-200 font-semibold rounded-xl transition-all hover:scale-105 active:scale-95"
          >
            Sign in
          </Link>
        </div>

        {/* Feature cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-3xl w-full">
          {[
            {
              icon: Zap,
              title: 'Real-time',
              desc: 'Messages delivered instantly with live subscriptions.',
            },
            {
              icon: Shield,
              title: 'Secure',
              desc: 'Row-level security ensures only you see your conversations.',
            },
            {
              icon: Users,
              title: 'Community',
              desc: 'Discover and chat with all registered members.',
            },
          ].map(({ icon: Icon, title, desc }) => (
            <div
              key={title}
              className="bg-bg-secondary border border-border-subtle rounded-2xl p-5 text-left hover:bg-bg-tertiary transition-colors"
            >
              <div className="w-9 h-9 rounded-lg bg-accent-muted flex items-center justify-center mb-3">
                <Icon className="w-4.5 h-4.5 text-accent-light" size={18} />
              </div>
              <h3 className="font-semibold text-slate-100 mb-1">{title}</h3>
              <p className="text-sm text-slate-500">{desc}</p>
            </div>
          ))}
        </div>
      </main>
    </div>
  )
}
