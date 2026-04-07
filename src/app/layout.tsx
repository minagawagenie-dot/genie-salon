import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Genie Secretary | ジニー秘書',
  description: 'サロン「Genie」オーナーけこ専用タスク管理アプリ',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ja" suppressHydrationWarning>
      <body className="min-h-screen bg-gray-50 dark:bg-gray-900 antialiased">
        {children}
      </body>
    </html>
  )
}
