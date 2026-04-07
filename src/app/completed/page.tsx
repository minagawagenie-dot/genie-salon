'use client'

import { useEffect, useState, useCallback } from 'react'
import { Task } from '@/types'
import TaskCard from '@/components/TaskCard'
import BottomNav from '@/components/BottomNav'
import { Trophy, RotateCcw } from 'lucide-react'
import { format } from 'date-fns'
import { ja } from 'date-fns/locale'

export default function CompletedPage() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [todayCount, setTodayCount] = useState(0)

  const loadTasks = useCallback(async () => {
    const res = await fetch('/api/tasks?status=completed&sortBy=createdAt')
    const data: Task[] = await res.json()
    setTasks(data)
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    setTodayCount(data.filter(t => t.completedAt && new Date(t.completedAt) >= today).length)
  }, [])

  useEffect(() => {
    loadTasks()
  }, [loadTasks])

  const handleRestore = async (id: string) => {
    await fetch(`/api/tasks/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'pending', completedAt: null }),
    })
    loadTasks()
  }

  // Group by completion date
  const groups: Record<string, Task[]> = {}
  tasks.forEach(task => {
    const date = task.completedAt
      ? format(new Date(task.completedAt), 'yyyy年M月d日 (EEE)', { locale: ja })
      : '日付不明'
    if (!groups[date]) groups[date] = []
    groups[date].push(task)
  })

  return (
    <div className="min-h-screen pb-24">
      {/* Header */}
      <header className="bg-gradient-to-r from-emerald-400 to-teal-400 text-white px-4 pt-12 pb-8 shadow-lg">
        <div className="max-w-lg mx-auto">
          <div className="flex items-center gap-2 mb-1">
            <Trophy className="w-5 h-5 opacity-80" />
            <span className="text-sm opacity-80 font-light">完了済みタスク</span>
          </div>
          <h1 className="text-2xl font-semibold">
            {todayCount > 0
              ? `今日は${todayCount}個完了しました！🎉`
              : 'まだ今日の完了がありません'}
          </h1>
          <p className="mt-1 text-sm opacity-90">累計 {tasks.length} 件完了</p>
        </div>
      </header>

      <main className="max-w-lg mx-auto px-4 py-5">
        {tasks.length === 0 ? (
          <div className="py-16 text-center">
            <p className="text-4xl mb-3">📋</p>
            <p className="text-gray-400 text-sm">完了したタスクはありません</p>
          </div>
        ) : (
          <div className="space-y-6">
            {Object.entries(groups).map(([date, dateTasks]) => (
              <section key={date}>
                <h2 className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-2 flex items-center gap-2">
                  <span>{date}</span>
                  <span className="text-pink-400">({dateTasks.length}件)</span>
                </h2>
                <div className="space-y-2">
                  {dateTasks.map(task => (
                    <div key={task.id} className="relative group">
                      <TaskCard task={task} compact />
                      <button
                        onClick={() => handleRestore(task.id)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 p-1.5 rounded-lg bg-white dark:bg-gray-700 shadow-sm text-gray-400 hover:text-blue-500 transition-all"
                        title="未完了に戻す"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}
      </main>

      <BottomNav />
    </div>
  )
}
