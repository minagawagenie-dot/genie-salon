'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Home, ListTodo, CheckCircle, Settings } from 'lucide-react'

const navItems = [
  { href: '/', icon: Home, label: 'ホーム' },
  { href: '/tasks', icon: ListTodo, label: 'タスク' },
  { href: '/completed', icon: CheckCircle, label: '完了済み' },
  { href: '/settings', icon: Settings, label: '設定' },
]

export default function BottomNav() {
  const pathname = usePathname()

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-white dark:bg-gray-800 border-t border-gray-100 dark:border-gray-700 safe-area-inset-bottom">
      <div className="flex items-center justify-around max-w-lg mx-auto">
        {navItems.map(({ href, icon: Icon, label }) => {
          const active = pathname === href
          return (
            <Link
              key={href}
              href={href}
              className={`flex flex-col items-center gap-0.5 py-3 px-4 min-w-[60px] transition-colors
                ${active ? 'text-pink-500' : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-300'}`}
            >
              <Icon className={`w-5 h-5 ${active ? 'fill-pink-100 dark:fill-pink-900/30' : ''}`} />
              <span className={`text-xs font-medium ${active ? 'text-pink-500' : ''}`}>{label}</span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
