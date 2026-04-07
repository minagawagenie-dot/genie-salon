import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function POST() {
  const existingCategories = await prisma.category.count()
  if (existingCategories > 0) {
    return NextResponse.json({ message: '既にデータが存在します' })
  }

  const categories = await prisma.category.createMany({
    data: [
      { name: 'サロン業務', color: '#F9A8D4', order: 0 },
      { name: '事務・経営', color: '#93C5FD', order: 1 },
      { name: 'SNS・集客', color: '#86EFAC', order: 2 },
      { name: '人事・採用', color: '#FCA5A5', order: 3 },
      { name: 'プライベート', color: '#D1D5DB', order: 4 },
    ],
  })

  const cats = await prisma.category.findMany({ orderBy: { order: 'asc' } })
  const today = new Date()
  const tomorrow = new Date(today.getTime() + 24 * 60 * 60 * 1000)
  const yesterday = new Date(today.getTime() - 24 * 60 * 60 * 1000)
  const nextWeek = new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000)

  await prisma.task.createMany({
    data: [
      {
        title: '材料発注（トリートメント剤）',
        categoryId: cats[0].id,
        priority: 'high',
        dueDate: today,
        memo: 'ケラチントリートメント×3本',
      },
      {
        title: '掃除チェック・消耗品補充',
        categoryId: cats[0].id,
        priority: 'low',
        dueDate: today,
      },
      {
        title: '確定申告書類の準備',
        categoryId: cats[1].id,
        priority: 'high',
        dueDate: yesterday,
        memo: '領収書の整理も忘れずに',
      },
      {
        title: 'インスタグラム投稿（ビフォーアフター）',
        categoryId: cats[2].id,
        priority: 'medium',
        dueDate: today,
      },
      {
        title: '求人掲載の更新',
        categoryId: cats[3].id,
        priority: 'medium',
        dueDate: tomorrow,
      },
      {
        title: 'ローン支払い確認',
        categoryId: cats[1].id,
        priority: 'high',
        dueDate: nextWeek,
        isRecurring: true,
        recurrence: JSON.stringify({ type: 'monthly', dayOfMonth: 25 }),
        memo: '毎月25日締め',
      },
      {
        title: 'SNS投稿計画（週間）',
        categoryId: cats[2].id,
        priority: 'medium',
        dueDate: nextWeek,
        isRecurring: true,
        recurrence: JSON.stringify({ type: 'weekly', dayOfWeek: 1 }),
      },
      {
        title: '機器メンテナンス確認',
        categoryId: cats[0].id,
        priority: 'low',
        dueDate: nextWeek,
      },
    ],
  })

  return NextResponse.json({ message: 'シードデータを作成しました', categories: categories.count })
}
