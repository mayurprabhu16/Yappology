import AuthForm from '@/components/auth/AuthForm'
import { MessageSquare } from 'lucide-react'
import Link from 'next/link'

export default function SignupPage() {
  return (
    <div className="min-h-screen bg-bg-primary flex items-center justify-center px-4 relative overflow-hidden">
      <div className="orb w-80 h-80 bg-violet-700 top-[-100px] left-[-80px]" />
      <div className="orb w-64 h-64 bg-pink-600 bottom-[-80px] right-[-60px]" />

      <div className="relative z-10 w-full max-w-sm">
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2 mb-6">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-500 to-purple-700 flex items-center justify-center shadow-glow-sm">
              <MessageSquare className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-xl">Yappology</span>
          </Link>
          <h1 className="text-2xl font-bold text-slate-100">Create an account</h1>
          <p className="text-slate-500 mt-1 text-sm">Join the conversation</p>
        </div>

        <AuthForm mode="signup" />

        <p className="text-center text-sm text-slate-500 mt-6">
          Already have an account?{' '}
          <Link href="/login" className="text-accent-light hover:text-white transition-colors font-medium">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  )
}
