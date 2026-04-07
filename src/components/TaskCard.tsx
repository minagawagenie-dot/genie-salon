'use client'

import { Task } from '@/types'
import PriorityBadge from './PriorityBadge'
import CategoryBadge from './CategoryBadge'
import DueDateLabel from './DueDateLabel'
import { Check, RefreshCw, Trash2, Pencil } from 'lucide-react'

interface Props {
  task: Task
  onComplete?: (id: string) => void
  onEdit?: (task: Task) => void
  onDelete?: (id: string) => void
  compact?: boolean
}

export default function TaskCard({ task, onComplete, onEdit, onDelete, compact = false }: Props) {
  const isOverdue =
    task.dueDate &&
    (() => {
      const d = new Date(task.dueDate!)
      d.setHours(0, 0, 0, 0)
      const today = new Date()
      today.setHours(0, 0, 0, 0)
      return d < today
    })()

  return (
    <div
      className={`bg-white dark:bg-gray-800 rounded-xl shadow-sm border transition-all
        ${task.priority === 'high' ? 'border-l-4 border-l-red-400 border-r border-t border-b border-gray-100 dark:border-gray-700' : 'border border-gray-100 dark:border-gray-700'}
        ${isOverdue ? 'bg-red-50 dark:bg-red-900/10' : ''}
        hover:shadow-md`}
    >
      <div className={`flex items-start gap-3 ${compact ? 'p-3' : 'p-4'}`}>
        {onComplete && task.status === 'pending' && (
          <button
            onClick={() => onComplete(task.id)}
            className="mt-0.5 w-6 h-6 rounded-full border-2 border-pink-300 hover:bg-pink-100 dark:hover:bg-pink-900/30 transition-colors flex-shrink-0 flex items-center justify-center"
            title="完了にする"
          >
            <Check className="w-3 h-3 text-pink-500 opacity-0 hover:opacity-100" />
          </button>
        )}
        {task.status === 'completed' && (
          <div className="mt-0.5 w-6 h-6 rounded-full bg-pink-400 flex-shrink-0 flex items-center justify-center">
            <Check className="w-3 h-3 text-white" />
          </div>
        )}

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <p className={`font-medium text-gray-800 dark:text-gray-100 leading-snug ${task.status === 'completed' ? 'line-through text-gray-400' : ''}`}>
              {task.title}
              {task.isRecurring && (
                <span title="繰り返しタスク"><RefreshCw className="inline w-3 h-3 ml-1 text-gray-400" /></span>
              )}
            </p>
            {!compact && (
              <div className="flex gap-1 flex-shrink-0">
                {onEdit && (
                  <button
                    onClick={() => onEdit(task)}
                    className="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-400 hover:text-gray-600"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                )}
                {onDelete && (
                  <button
                    onClick={() => onDelete(task.id)}
                    className="p-1 rounded hover:bg-red-50 dark:hover:bg-red-900/20 text-gray-400 hover:text-red-500"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
            <PriorityBadge priority={task.priority} />
            {task.category && <CategoryBadge category={task.category} />}
            {task.dueDate && <DueDateLabel dueDate={task.dueDate} />}
          </div>

          {task.memo && !compact && (
            <p className="mt-2 text-xs text-gray-500 dark:text-gray-400 line-clamp-2">{task.memo}</p>
          )}
        </div>
      </div>
    </div>
  )
}
