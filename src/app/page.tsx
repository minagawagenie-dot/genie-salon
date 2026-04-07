'use client'

import { useEffect, useState, useCallback } from 'react'
import { Task, Category } from '@/types'
import TaskCard from '@/components/TaskCard'
import TaskForm from '@/components/TaskForm'
import BottomNav from '@/components/BottomNav'
import { Plus, Sparkles, AlertCircle, CalendarDays, ChevronRight } from 'lucide-react'
import Link from 'next/link'

export default function DashboardPage() {
  const [todayTasks, setTodayTasks] = useState<Task[]>([])
  const [overdueTasks, setOverdueTasks] = useState<Task[]>([])
  const [weekTasks, setWeekTasks] = useState<Task[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [showForm, setShowForm] = useState(false)
  const [greeting, setGreeting] = useState('')

  const loadData = useCallback(async () => {
    const [todayRes, overdueRes, weekRes, catRes] = await Promise.all([
      fetch('/api/tasks?status=pending&dueDateFilter=today'),
      fetch('/api/tasks?status=pending&dueDateFilter=overdue'),
      fetch('/api/tasks?status=pending&dueDateFilter=week'),
      fetch('/api/categories'),
    ])
    const [today, overdue, week, cats] = await Promise.all([
      todayRes.json(),
      overdueRes.json(),
      weekRes.json(),
      catRes.json(),
    ])
    setTodayTasks(today)
    setOverdueTasks(overdue)
    const todayIds = new Set((today as Task[]).map(t => t.id))
    setWeekTasks((week as Task[]).filter(t => !todayIds.has(t.id)))
    setCategories(cats)
  }, [])

  useEffect(() => {
    const hour = new Date().getHours()
    if (hour < 11) setGreeting('おはようございます')
    else if (hour < 17) setGreeting('こんにちは')
    else setGreeting('お疲れ様です')
  }, [])

  useEffect(() => {
    const init = async () => {
      await fetch('/api/seed', { method: 'POST' })
      await loadData()
    }
    init()
  }, [loadData])

  const handleComplete = async (id: string) => {
    await fetch(`/api/tasks/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'completed' }),
    })
    loadData()
  }

  const handleSave = async (data: Partial<Task>) => {
    await fetch('/api/tasks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    })
    loadData()
  }

  const totalPending = todayTasks.length + overdueTasks.length + weekTasks.length

  return (
    <div className="min-h-screen pb-24">
      {/* Header */}
      <header className="bg-gradient-to-r from-pink-400 via-rose-400 to-pink-500 text-white px-4 pt-12 pb-8 shadow-lg">
        <div className="max-w-lg mx-auto">
          <div className="flex items-center gap-2 mb-1">
            <Sparkles className="w-5 h-5 opacity-80" />
            <span className="text-sm opacity-80 font-light">Genie Secretary</span>
          </div>
          <h1 className="text-2xl font-semibold tracking-wide">けこさん、{greeting}！</h1>
          <p className="mt-1 text-sm opacity-90">
            {overdueTasks.length > 0
              ? `⚠️ 期限切れが${overdueTasks.length}件あります`
              : totalPending > 0
                ? `今日のタスクは${todayTasks.length}件です`
                : '今日のタスクはすべて完了です！ ✨'}
          </p>
        </div>
      </header>

      <main className="max-w-lg mx-auto px-4 py-5 space-y-5">
        {/* 期限切れ */}
        {overdueTasks.length > 0 && (
          <section>
            <div className="flex items-center gap-2 mb-3">
              <AlertCircle className="w-4 h-4 text-red-500" />
              <h2 className="text-sm font-semibold text-red-600 dark:text-red-400">
                期限切れ ({overdueTasks.length})
              </h2>
            </div>
            <div className="space-y-2">
              {overdueTasks.map(task => (
                <TaskCard
                  key={task.id}
                  task={task}
                  onComplete={handleComplete}
                  compact
                />
              ))}
            </div>
          </section>
        )}

        {/* 今日やること */}
        <section>
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <span className="text-base">📌</span>
              <h2 className="text-sm font-semibold text-gray-700 dark:text-gray-200">
                今日やること ({todayTasks.length})
              </h2>
            </div>
            <Link href="/tasks?filter=today" className="text-xs text-pink-400 hover:text-pink-600 flex items-center gap-0.5">
              全て見る <ChevronRight className="w-3 h-3" />
            </Link>
          </div>
          {todayTasks.length === 0 ? (
            <div className="py-6 text-center text-sm text-gray-400 bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700">
              今日の予定はありません ✨
            </div>
          ) : (
            <div className="space-y-2">
              {todayTasks.map(task => (
                <TaskCard
                  key={task.id}
                  task={task}
                  onComplete={handleComplete}
                  compact
                />
              ))}
            </div>
          )}
        </section>

        {/* 今週の予定 */}
        {weekTasks.length > 0 && (
          <section>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <CalendarDays className="w-4 h-4 text-blue-400" />
                <h2 className="text-sm font-semibold text-gray-700 dark:text-gray-200">
                  今週の予定 ({weekTasks.length})
                </h2>
              </div>
              <Link href="/tasks" className="text-xs text-pink-400 hover:text-pink-600 flex items-center gap-0.5">
                全て見る <ChevronRight className="w-3 h-3" />
              </Link>
            </div>
            <div className="space-y-2">
              {weekTasks.slice(0, 3).map(task => (
                <TaskCard
                  key={task.id}
                  task={task}
                  onComplete={handleComplete}
                  compact
                />
              ))}
              {weekTasks.length > 3 && (
                <Link href="/tasks" className="block text-center text-xs text-gray-400 hover:text-pink-400 py-2">
                  さらに {weekTasks.length - 3} 件を表示
                </Link>
              )}
            </div>
          </section>
        )}
      </main>

      {/* FAB */}
      <button
        onClick={() => setShowForm(true)}
        className="fixed right-5 bottom-20 w-14 h-14 bg-gradient-to-r from-pink-400 to-rose-400 rounded-full shadow-lg shadow-pink-200 dark:shadow-pink-900/40 flex items-center justify-center hover:scale-110 transition-transform active:scale-95"
        title="タスクを追加"
      >
        <Plus className="w-6 h-6 text-white" />
      </button>

      <BottomNav />

      {showForm && (
        <TaskForm
          categories={categories}
          onSave={handleSave}
          onClose={() => setShowForm(false)}
        />
      )}
    </div>
  )
}
