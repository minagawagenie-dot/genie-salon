'use client'

import { useEffect, useState, useCallback } from 'react'
import { Category } from '@/types'
import CategoryManager from '@/components/CategoryManager'
import BottomNav from '@/components/BottomNav'
import { Settings, Moon, Sun, Monitor } from 'lucide-react'

type ThemeMode = 'system' | 'light' | 'dark'

export default function SettingsPage() {
  const [categories, setCategories] = useState<Category[]>([])
  const [themeMode, setThemeMode] = useState<ThemeMode>('system')

  const loadCategories = useCallback(async () => {
    const res = await fetch('/api/categories')
    setCategories(await res.json())
  }, [])

  useEffect(() => {
    loadCategories()
    const saved = localStorage.getItem('theme') as ThemeMode | null
    setThemeMode(saved || 'system')
  }, [loadCategories])

  const handleThemeChange = (mode: ThemeMode) => {
    setThemeMode(mode)
    localStorage.setItem('theme', mode)
    if (mode === 'dark') {
      document.documentElement.classList.add('dark')
    } else if (mode === 'light') {
      document.documentElement.classList.remove('dark')
    } else {
      if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
        document.documentElement.classList.add('dark')
      } else {
        document.documentElement.classList.remove('dark')
      }
    }
  }

  const handleAddCategory = async (name: string, color: string) => {
    await fetch('/api/categories', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, color }),
    })
    loadCategories()
  }

  const handleUpdateCategory = async (id: string, name: string, color: string) => {
    await fetch(`/api/categories/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, color }),
    })
    loadCategories()
  }

  const handleDeleteCategory = async (id: string) => {
    if (!confirm('このカテゴリを削除しますか？\nこのカテゴリのタスクは「カテゴリなし」になります。')) return
    await fetch(`/api/categories/${id}`, { method: 'DELETE' })
    loadCategories()
  }

  const THEME_OPTIONS: { value: ThemeMode; icon: React.ReactNode; label: string }[] = [
    { value: 'light', icon: <Sun className="w-4 h-4" />, label: 'ライト' },
    { value: 'dark', icon: <Moon className="w-4 h-4" />, label: 'ダーク' },
    { value: 'system', icon: <Monitor className="w-4 h-4" />, label: 'システム' },
  ]

  return (
    <div className="min-h-screen pb-24">
      <header className="bg-white dark:bg-gray-800 border-b border-gray-100 dark:border-gray-700 px-4 pt-12 pb-4">
        <div className="max-w-lg mx-auto flex items-center gap-2">
          <Settings className="w-5 h-5 text-gray-500" />
          <h1 className="text-lg font-semibold text-gray-800 dark:text-gray-100">設定</h1>
        </div>
      </header>

      <main className="max-w-lg mx-auto px-4 py-5 space-y-6">
        {/* テーマ */}
        <section>
          <h2 className="text-sm font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wide mb-3">
            テーマ
          </h2>
          <div className="flex gap-3">
            {THEME_OPTIONS.map(({ value, icon, label }) => (
              <button
                key={value}
                onClick={() => handleThemeChange(value)}
                className={`flex-1 flex flex-col items-center gap-2 py-3 rounded-xl border-2 text-sm transition-all
                  ${themeMode === value
                    ? 'border-pink-400 bg-pink-50 text-pink-600 dark:bg-pink-900/20 dark:text-pink-300'
                    : 'border-gray-200 dark:border-gray-700 text-gray-500 hover:border-gray-300'}`}
              >
                {icon}
                <span>{label}</span>
              </button>
            ))}
          </div>
        </section>

        {/* カテゴリ管理 */}
        <section>
          <h2 className="text-sm font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wide mb-3">
            カテゴリ管理
          </h2>
          <CategoryManager
            categories={categories}
            onAdd={handleAddCategory}
            onUpdate={handleUpdateCategory}
            onDelete={handleDeleteCategory}
          />
        </section>

        {/* アプリ情報 */}
        <section>
          <h2 className="text-sm font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wide mb-3">
            アプリ情報
          </h2>
          <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 p-4 space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">アプリ名</span>
              <span className="text-gray-800 dark:text-gray-200">Genie Secretary</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">バージョン</span>
              <span className="text-gray-800 dark:text-gray-200">1.0.0</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">オーナー</span>
              <span className="text-gray-800 dark:text-gray-200">けこ</span>
            </div>
          </div>
        </section>
      </main>

      <BottomNav />
    </div>
  )
}
