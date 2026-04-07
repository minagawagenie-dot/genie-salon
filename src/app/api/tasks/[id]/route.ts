import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const task = await prisma.task.findUnique({ where: { id }, include: { category: true } })
  if (!task) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  return NextResponse.json(task)
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const body = await req.json()
  const { title, categoryId, priority, dueDate, isRecurring, recurrence, memo, status } = body

  const data: Record<string, unknown> = {}
  if (title !== undefined) data.title = title
  if (categoryId !== undefined) data.categoryId = categoryId || null
  if (priority !== undefined) data.priority = priority
  if (dueDate !== undefined) data.dueDate = dueDate ? new Date(dueDate) : null
  if (isRecurring !== undefined) data.isRecurring = isRecurring
  if (recurrence !== undefined) data.recurrence = recurrence ? JSON.stringify(recurrence) : null
  if (memo !== undefined) data.memo = memo || null
  if (status !== undefined) {
    data.status = status
    data.completedAt = status === 'completed' ? new Date() : null
  }

  const task = await prisma.task.update({ where: { id }, data, include: { category: true } })

  // 繰り返しタスクが完了した場合、次のタスクを生成
  if (status === 'completed' && task.isRecurring && task.recurrence) {
    const rule = JSON.parse(task.recurrence as string)
    const nextDueDate = getNextDueDate(rule, task.dueDate || new Date())
    if (nextDueDate) {
      await prisma.task.create({
        data: {
          title: task.title,
          categoryId: task.categoryId,
          priority: task.priority,
          dueDate: nextDueDate,
          isRecurring: true,
          recurrence: task.recurrence,
          memo: task.memo,
        },
      })
    }
  }

  return NextResponse.json(task)
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  await prisma.task.delete({ where: { id } })
  return NextResponse.json({ success: true })
}

function getNextDueDate(rule: { type: string; dayOfWeek?: number; dayOfMonth?: number }, from: Date): Date | null {
  const base = new Date(from)
  if (rule.type === 'daily') {
    base.setDate(base.getDate() + 1)
    return base
  }
  if (rule.type === 'weekly') {
    base.setDate(base.getDate() + 7)
    return base
  }
  if (rule.type === 'monthly') {
    base.setMonth(base.getMonth() + 1)
    return base
  }
  return null
}
