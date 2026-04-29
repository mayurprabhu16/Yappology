import AuthForm from '@/components/auth/AuthForm'
import { MessageSquare } from 'lucide-react'
import Link from 'next/link'

export default function LoginPage() {
  return (
    <div className="min-h-screen bg-bg-primary flex items-center justify-center px-4 relative overflow-hidden">
      <div className="orb w-80 h-80 bg-purple-700 top-[-120px] right-[-80px]" />
      <div className="orb w-64 h-64 bg-cyan-600 bottom-[-80px] left-[-60px]" />

      <div className="relative z-10 w-full max-w-sm">
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2 mb-6">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-500 to-purple-700 flex items-center justify-center shadow-glow-sm">
              <MessageSquare className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-xl">Yappology</span>
          </Link>
          <h1 className="text-2xl font-bold text-slate-100">Welcome back</h1>
          <p className="text-slate-500 mt-1 text-sm">Sign in to your account</p>
        </div>

        <AuthForm mode="login" />

        <p className="text-center text-sm text-slate-500 mt-6">
          Don&apos;t have an account?{' '}
          <Link href="/signup" className="text-accent-light hover:text-white transition-colors font-medium">
            Sign up
          </Link>
        </p>
      </div>
    </div>
  )
}
