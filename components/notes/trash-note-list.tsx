// components/notes/trash-note-list.tsx
// 휴지통에 있는 삭제된 노트 목록을 표시하는 컴포넌트
// 복구 및 영구 삭제 기능을 제공
// 관련 파일: app/trash/page.tsx, components/notes/trash-note-card.tsx, lib/notes/actions.ts

'use client'

import { useEffect, useState } from 'react'
import { getDeletedNotes } from '@/lib/notes/actions'
import { TrashNoteCard } from './trash-note-card'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { RefreshCw, Trash2 } from 'lucide-react'

interface DeletedNote {
  id: string
  title: string
  content: string | null
  createdAt: Date | null
  updatedAt: Date | null
  deletedAt: Date | null
}

export function TrashNoteList() {
  const [notes, setNotes] = useState<DeletedNote[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const loadDeletedNotes = async () => {
    try {
      setLoading(true)
      setError(null)
      
      const result = await getDeletedNotes()
      
      if (result.success && result.data) {
        setNotes(result.data)
      } else {
        setError(result.error || '삭제된 노트를 불러오는데 실패했습니다.')
      }
    } catch (err) {
      console.error('삭제된 노트 로딩 오류:', err)
      setError('삭제된 노트를 불러오는 중 오류가 발생했습니다.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadDeletedNotes()
  }, [])

  const handleNoteRestored = (noteId: string) => {
    setNotes(prev => prev.filter(note => note.id !== noteId))
  }

  const handleNotePermanentlyDeleted = (noteId: string) => {
    setNotes(prev => prev.filter(note => note.id !== noteId))
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="flex items-center space-x-2 text-gray-500">
          <RefreshCw className="w-4 h-4 animate-spin" />
          <span>삭제된 노트를 불러오는 중...</span>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <div className="text-red-600 mb-4">{error}</div>
        <Button onClick={loadDeletedNotes} variant="outline">
          <RefreshCw className="w-4 h-4 mr-2" />
          다시 시도
        </Button>
      </div>
    )
  }

  if (notes.length === 0) {
    return (
      <div className="text-center py-12">
        <Trash2 className="w-16 h-16 text-gray-300 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">휴지통이 비어있습니다</h3>
        <p className="text-gray-500 mb-6">
          삭제된 노트가 없습니다. 삭제된 노트는 여기에 표시됩니다.
        </p>
        <Button asChild variant="outline">
          <Link href="/">노트 목록으로 돌아가기</Link>
        </Button>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-600">
          총 {notes.length}개의 삭제된 노트
        </p>
        <Button onClick={loadDeletedNotes} variant="outline" size="sm">
          <RefreshCw className="w-4 h-4 mr-2" />
          새로고침
        </Button>
      </div>
      
      <div className="grid gap-4">
        {notes.map((note) => (
          <TrashNoteCard
            key={note.id}
            note={note}
            onRestored={handleNoteRestored}
            onPermanentlyDeleted={handleNotePermanentlyDeleted}
          />
        ))}
      </div>
    </div>
  )
}
