'use client'

import { format, isToday, isTomorrow, isPast, differenceInDays } from 'date-fns'
import { ja } from 'date-fns/locale'

export default function DueDateLabel({ dueDate }: { dueDate: string | null }) {
  if (!dueDate) return null
  const date = new Date(dueDate)
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const d = new Date(date)
  d.setHours(0, 0, 0, 0)

  let label = ''
  let className = ''

  if (isPast(d) && !isToday(d)) {
    const days = Math.abs(differenceInDays(d, today))
    label = `${days}日前 期限切れ`
    className = 'text-red-600 font-semibold'
  } else if (isToday(d)) {
    label = '今日'
    className = 'text-orange-600 font-semibold'
  } else if (isTomorrow(d)) {
    label = '明日'
    className = 'text-yellow-600 font-semibold'
  } else {
    const diff = differenceInDays(d, today)
    if (diff <= 7) {
      label = `${diff}日後`
      className = 'text-blue-600'
    } else {
      label = format(d, 'M/d (EEE)', { locale: ja })
      className = 'text-gray-500'
    }
  }

  return <span className={`text-xs ${className}`}>{label}</span>
}
