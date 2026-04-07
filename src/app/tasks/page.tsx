'use client'

import { useEffect, useState, useCallback, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import { Task, Category } from '@/types'
import TaskCard from '@/components/TaskCard'
import TaskForm from '@/components/TaskForm'
import BottomNav from '@/components/BottomNav'
import { Plus, SlidersHorizontal, X } from 'lucide-react'

type DueDateFilter = 'all' | 'today' | 'week' | 'month' | 'overdue'
type SortBy = 'createdAt' | 'priority' | 'dueDate' | 'category'

function TasksContent() {
  const searchParams = useSearchParams()
  const [tasks, setTasks] = useState<Task[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [selectedCategory, setSelectedCategory] = useState<string>('')
  const [selectedPriority, setSelectedPriority] = useState<string>('')
  const [dueDateFilter, setDueDateFilter] = useState<DueDateFilter>(
    (searchParams.get('filter') as DueDateFilter) || 'all'
  )
  const [sortBy, setSortBy] = useState<SortBy>('dueDate')
  const [showFilters, setShowFilters] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [editingTask, setEditingTask] = useState<Task | null>(null)

  const loadTasks = useCallback(async () => {
    const params = new URLSearchParams({ status: 'pending', sortBy })
    if (selectedCategory) params.set('categoryId', selectedCategory)
    if (selectedPriority) params.set('priority', selectedPriority)
    if (dueDateFilter !== 'all') params.set('dueDateFilter', dueDateFilter)
    const res = await fetch(`/api/tasks?${params}`)
    setTasks(await res.json())
  }, [selectedCategory, selectedPriority, dueDateFilter, sortBy])

  const loadCategories = useCallback(async () => {
    const res = await fetch('/api/categories')
    setCategories(await res.json())
  }, [])

  useEffect(() => {
    loadTasks()
    loadCategories()
  }, [loadTasks, loadCategories])

  const handleComplete = async (id: string) => {
    await fetch(`/api/tasks/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'completed' }),
    })
    loadTasks()
  }

  const handleDelete = async (id: string) => {
    if (!confirm('このタスクを削除しますか？')) return
    await fetch(`/api/tasks/${id}`, { method: 'DELETE' })
    loadTasks()
  }

  const handleSave = async (data: Partial<Task>) => {
    if (editingTask) {
      await fetch(`/api/tasks/${editingTask.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
    } else {
      await fetch('/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
    }
    setEditingTask(null)
    setShowForm(false)
    loadTasks()
  }

  const hasFilters = selectedCategory || selectedPriority || dueDateFilter !== 'all'

  const DATE_FILTERS: { value: DueDateFilter; label: string }[] = [
    { value: 'all', label: '全て' },
    { value: 'today', label: '今日' },
    { value: 'week', label: '今週' },
    { value: 'month', label: '今月' },
    { value: 'overdue', label: '期限切れ' },
  ]

  return (
    <div className="min-h-screen pb-24">
      {/* Header */}
      <header className="bg-white dark:bg-gray-800 border-b border-gray-100 dark:border-gray-700 px-4 pt-12 pb-3 sticky top-0 z-30">
        <div className="max-w-lg mx-auto">
          <div className="flex items-center justify-between">
            <h1 className="text-lg font-semibold text-gray-800 dark:text-gray-100">タスク一覧</h1>
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm transition-colors
                ${showFilters || hasFilters ? 'bg-pink-100 text-pink-600 dark:bg-pink-900/30 dark:text-pink-300' : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300'}`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              フィルター
              {hasFilters && <span className="w-2 h-2 bg-pink-500 rounded-full" />}
            </button>
          </div>

          {/* Date filter chips */}
          <div className="flex gap-2 mt-3 overflow-x-auto pb-1 scrollbar-hide">
            {DATE_FILTERS.map(f => (
              <button
                key={f.value}
                onClick={() => setDueDateFilter(f.value)}
                className={`flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-medium transition-colors
                  ${dueDateFilter === f.value
                    ? 'bg-pink-400 text-white'
                    : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200'}`}
              >
                {f.label}
              </button>
            ))}
          </div>

          {/* Expanded filters */}
          {showFilters && (
            <div className="mt-3 p-3 bg-gray-50 dark:bg-gray-700/50 rounded-xl space-y-3">
              <div>
                <p className="text-xs text-gray-500 mb-1.5">カテゴリ</p>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    onClick={() => setSelectedCategory('')}
                    className={`px-2.5 py-1 rounded-full text-xs transition-colors
                      ${!selectedCategory ? 'bg-gray-700 text-white dark:bg-gray-200 dark:text-gray-800' : 'bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-300'}`}
                  >
                    全て
                  </button>
                  {categories.map(cat => (
                    <button
                      key={cat.id}
                      onClick={() => setSelectedCategory(cat.id === selectedCategory ? '' : cat.id)}
                      className={`px-2.5 py-1 rounded-full text-xs transition-colors border
                        ${selectedCategory === cat.id ? 'text-white' : 'bg-white dark:bg-gray-700 text-gray-600 dark:text-gray-300'}`}
                      style={
                        selectedCategory === cat.id
                          ? { backgroundColor: cat.color, borderColor: cat.color }
                          : { borderColor: cat.color + '60' }
                      }
                    >
                      {cat.name}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-xs text-gray-500 mb-1.5">優先度</p>
                <div className="flex gap-1.5">
                  {['', 'high', 'medium', 'low'].map((p, i) => (
                    <button
                      key={p}
                      onClick={() => setSelectedPriority(p)}
                      className={`px-2.5 py-1 rounded-full text-xs transition-colors border
                        ${selectedPriority === p
                          ? i === 0 ? 'bg-gray-700 text-white border-gray-700 dark:bg-gray-200 dark:text-gray-800 dark:border-gray-200'
                            : i === 1 ? 'bg-red-100 text-red-700 border-red-300'
                              : i === 2 ? 'bg-yellow-100 text-yellow-700 border-yellow-300'
                                : 'bg-green-100 text-green-700 border-green-300'
                          : 'bg-white dark:bg-gray-700 border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-300'}`}
                    >
                      {['全て', '高', '中', '低'][i]}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-xs text-gray-500 mb-1.5">並び順</p>
                <div className="flex gap-1.5 flex-wrap">
                  {[
                    { value: 'dueDate', label: '期限順' },
                    { value: 'priority', label: '優先度順' },
                    { value: 'category', label: 'カテゴリ順' },
                    { value: 'createdAt', label: '作成日順' },
                  ].map(s => (
                    <button
                      key={s.value}
                      onClick={() => setSortBy(s.value as SortBy)}
                      className={`px-2.5 py-1 rounded-full text-xs transition-colors border
                        ${sortBy === s.value
                          ? 'bg-gray-700 text-white border-gray-700 dark:bg-gray-200 dark:text-gray-800'
                          : 'bg-white dark:bg-gray-700 border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-300'}`}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>
              {hasFilters && (
                <button
                  onClick={() => { setSelectedCategory(''); setSelectedPriority(''); setDueDateFilter('all') }}
                  className="flex items-center gap-1 text-xs text-red-500 hover:text-red-700"
                >
                  <X className="w-3 h-3" /> フィルターをリセット
                </button>
              )}
            </div>
          )}
        </div>
      </header>

      <main className="max-w-lg mx-auto px-4 py-4">
        {tasks.length === 0 ? (
          <div className="py-16 text-center">
            <p className="text-4xl mb-3">✨</p>
            <p className="text-gray-400 text-sm">該当するタスクはありません</p>
          </div>
        ) : (
          <div className="space-y-2">
            <p className="text-xs text-gray-400 mb-3">{tasks.length} 件のタスク</p>
            {tasks.map(task => (
              <TaskCard
                key={task.id}
                task={task}
                onComplete={handleComplete}
                onEdit={t => { setEditingTask(t); setShowForm(true) }}
                onDelete={handleDelete}
              />
            ))}
          </div>
        )}
      </main>

      <button
        onClick={() => { setEditingTask(null); setShowForm(true) }}
        className="fixed right-5 bottom-20 w-14 h-14 bg-gradient-to-r from-pink-400 to-rose-400 rounded-full shadow-lg shadow-pink-200 dark:shadow-pink-900/40 flex items-center justify-center hover:scale-110 transition-transform active:scale-95"
        title="タスクを追加"
      >
        <Plus className="w-6 h-6 text-white" />
      </button>

      <BottomNav />

      {showForm && (
        <TaskForm
          task={editingTask}
          categories={categories}
          onSave={handleSave}
          onClose={() => { setShowForm(false); setEditingTask(null) }}
        />
      )}
    </div>
  )
}

export default function TasksPage() {
  return (
    <Suspense>
      <TasksContent />
    </Suspense>
  )
}
