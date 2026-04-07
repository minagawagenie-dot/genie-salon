'use client'

import { Category } from '@/types'

export default function CategoryBadge({ category }: { category: Category | null }) {
  if (!category) return null
  return (
    <span
      className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium"
      style={{ backgroundColor: category.color + '40', color: category.color, border: `1px solid ${category.color}80` }}
    >
      {category.name}
    </span>
  )
}
