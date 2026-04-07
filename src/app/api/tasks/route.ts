import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const status = searchParams.get('status') || 'pending'
  const categoryId = searchParams.get('categoryId')
  const priority = searchParams.get('priority')
  const dueDateFilter = searchParams.get('dueDateFilter')
  const sortBy = searchParams.get('sortBy') || 'createdAt'

  const now = new Date()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const todayEnd = new Date(today.getTime() + 24 * 60 * 60 * 1000)
  const weekEnd = new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000)
  const monthEnd = new Date(today.getFullYear(), today.getMonth() + 1, today.getDate())

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const where: any = { status }
  if (categoryId) where.categoryId = categoryId
  if (priority) where.priority = priority
  if (dueDateFilter === 'today') {
    where.dueDate = { gte: today, lt: todayEnd }
  } else if (dueDateFilter === 'week') {
    where.dueDate = { gte: today, lt: weekEnd }
  } else if (dueDateFilter === 'month') {
    where.dueDate = { gte: today, lt: monthEnd }
  } else if (dueDateFilter === 'overdue') {
    where.dueDate = { lt: today }
  }

  const priorityOrder: Record<string, number> = { high: 0, medium: 1, low: 2 }
  const tasks = await prisma.task.findMany({
    where,
    include: { category: true },
    orderBy:
      sortBy === 'priority'
        ? { priority: 'asc' }
        : sortBy === 'dueDate'
          ? { dueDate: 'asc' }
          : sortBy === 'category'
            ? { category: { name: 'asc' } }
            : { createdAt: 'desc' },
  })

  if (sortBy === 'priority') {
    tasks.sort((a, b) => (priorityOrder[a.priority] ?? 99) - (priorityOrder[b.priority] ?? 99))
  }

  return NextResponse.json(tasks)
}

export async function POST(req: NextRequest) {
  const body = await req.json()
  const { title, categoryId, priority, dueDate, isRecurring, recurrence, memo } = body

  if (!title) {
    return NextResponse.json({ error: 'タスク名は必須です' }, { status: 400 })
  }

  const task = await prisma.task.create({
    data: {
      title,
      categoryId: categoryId || null,
      priority: priority || 'medium',
      dueDate: dueDate ? new Date(dueDate) : null,
      isRecurring: isRecurring || false,
      recurrence: recurrence ? JSON.stringify(recurrence) : null,
      memo: memo || null,
    },
    include: { category: true },
  })
  return NextResponse.json(task, { status: 201 })
}
