import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const categories = await prisma.category.findMany({
    orderBy: { order: 'asc' },
    include: { tasks: { where: { status: 'pending' } } },
  })
  return NextResponse.json(categories)
}

export async function POST(req: NextRequest) {
  const body = await req.json()
  const { name, color } = body

  if (!name || !color) {
    return NextResponse.json({ error: 'name と color は必須です' }, { status: 400 })
  }

  const maxOrder = await prisma.category.aggregate({ _max: { order: true } })
  const category = await prisma.category.create({
    data: { name, color, order: (maxOrder._max.order ?? -1) + 1 },
  })
  return NextResponse.json(category, { status: 201 })
}
