import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Yappology — Real-time Messaging',
  description: 'Connect and yap with people in real time.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="h-full">
      <body className="h-full bg-bg-primary text-slate-100 antialiased">{children}</body>
    </html>
  )
}
