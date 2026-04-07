'use client'

import { useState } from 'react'
import { Category } from '@/types'
import { Pencil, Trash2, Plus, Check, X } from 'lucide-react'

interface Props {
  categories: Category[]
  onAdd: (name: string, color: string) => Promise<void>
  onUpdate: (id: string, name: string, color: string) => Promise<void>
  onDelete: (id: string) => Promise<void>
}

const PRESET_COLORS = [
  '#F9A8D4', '#FCA5A5', '#FCD34D', '#86EFAC',
  '#93C5FD', '#C4B5FD', '#FBA5DB', '#D1D5DB',
]

export default function CategoryManager({ categories, onAdd, onUpdate, onDelete }: Props) {
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editName, setEditName] = useState('')
  const [editColor, setEditColor] = useState('#F9A8D4')
  const [adding, setAdding] = useState(false)
  const [newName, setNewName] = useState('')
  const [newColor, setNewColor] = useState('#93C5FD')

  const startEdit = (cat: Category) => {
    setEditingId(cat.id)
    setEditName(cat.name)
    setEditColor(cat.color)
  }

  const cancelEdit = () => setEditingId(null)

  const saveEdit = async () => {
    if (!editingId) return
    await onUpdate(editingId, editName, editColor)
    setEditingId(null)
  }

  const handleAdd = async () => {
    if (!newName.trim()) return
    await onAdd(newName.trim(), newColor)
    setNewName('')
    setAdding(false)
  }

  return (
    <div className="space-y-3">
      {categories.map(cat => (
        <div key={cat.id} className="flex items-center gap-2 p-3 rounded-xl border border-gray-100 dark:border-gray-700 bg-white dark:bg-gray-800">
          {editingId === cat.id ? (
            <>
              <div className="flex gap-1.5 flex-wrap">
                {PRESET_COLORS.map(c => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setEditColor(c)}
                    className={`w-5 h-5 rounded-full transition-transform ${editColor === c ? 'scale-125 ring-2 ring-offset-1 ring-gray-400' : ''}`}
                    style={{ backgroundColor: c }}
                  />
                ))}
              </div>
              <input
                value={editName}
                onChange={e => setEditName(e.target.value)}
                className="flex-1 px-2 py-1 rounded-lg border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-sm focus:outline-none focus:ring-2 focus:ring-pink-300"
              />
              <button onClick={saveEdit} className="p-1 text-green-500 hover:text-green-700"><Check className="w-4 h-4" /></button>
              <button onClick={cancelEdit} className="p-1 text-gray-400 hover:text-gray-600"><X className="w-4 h-4" /></button>
            </>
          ) : (
            <>
              <div className="w-4 h-4 rounded-full flex-shrink-0" style={{ backgroundColor: cat.color }} />
              <span className="flex-1 text-sm text-gray-700 dark:text-gray-200">{cat.name}</span>
              <button onClick={() => startEdit(cat)} className="p-1 text-gray-400 hover:text-gray-600"><Pencil className="w-3.5 h-3.5" /></button>
              <button onClick={() => onDelete(cat.id)} className="p-1 text-gray-400 hover:text-red-500"><Trash2 className="w-3.5 h-3.5" /></button>
            </>
          )}
        </div>
      ))}

      {adding ? (
        <div className="p-3 rounded-xl border-2 border-dashed border-pink-200 dark:border-pink-800 space-y-2">
          <div className="flex gap-1.5 flex-wrap">
            {PRESET_COLORS.map(c => (
              <button
                key={c}
                type="button"
                onClick={() => setNewColor(c)}
                className={`w-5 h-5 rounded-full transition-transform ${newColor === c ? 'scale-125 ring-2 ring-offset-1 ring-gray-400' : ''}`}
                style={{ backgroundColor: c }}
              />
            ))}
          </div>
          <div className="flex gap-2">
            <input
              value={newName}
              onChange={e => setNewName(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleAdd()}
              placeholder="カテゴリ名..."
              className="flex-1 px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-sm focus:outline-none focus:ring-2 focus:ring-pink-300"
              autoFocus
            />
            <button onClick={handleAdd} className="px-3 py-2 rounded-xl bg-pink-400 text-white text-sm font-medium hover:bg-pink-500">追加</button>
            <button onClick={() => setAdding(false)} className="px-3 py-2 rounded-xl border border-gray-200 text-gray-500 text-sm hover:bg-gray-50">キャンセル</button>
          </div>
        </div>
      ) : (
        <button
          onClick={() => setAdding(true)}
          className="w-full py-2.5 rounded-xl border-2 border-dashed border-gray-200 dark:border-gray-700 text-gray-400 hover:border-pink-300 hover:text-pink-400 transition-colors flex items-center justify-center gap-2 text-sm"
        >
          <Plus className="w-4 h-4" />
          カテゴリを追加
        </button>
      )}
    </div>
  )
}
