export type Priority = 'high' | 'medium' | 'low'
export type Status = 'pending' | 'completed'
export type RecurrenceType = 'none' | 'daily' | 'weekly' | 'monthly' | 'custom'

export interface Category {
  id: string
  name: string
  color: string
  order: number
  createdAt: string
}

export interface Task {
  id: string
  title: string
  categoryId: string | null
  category: Category | null
  priority: Priority
  dueDate: string | null
  isRecurring: boolean
  recurrence: string | null
  memo: string | null
  status: Status
  completedAt: string | null
  createdAt: string
  updatedAt: string
}

export interface RecurrenceRule {
  type: RecurrenceType
  dayOfWeek?: number
  dayOfMonth?: number
  customDescription?: string
}
