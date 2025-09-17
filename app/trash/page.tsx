// app/trash/page.tsx
// 휴지통 페이지 - 삭제된 노트 목록 표시 및 복구/영구삭제 기능
// 삭제된 노트들을 관리하는 전용 페이지
// 관련 파일: components/notes/trash-note-card.tsx, lib/notes/actions.ts

import { Suspense } from 'react'
import { TrashNoteList } from '@/components/notes/trash-note-list'
import { TrashNoteListSkeleton } from '@/components/notes/trash-note-list-skeleton'
import { Button } from '@/components/ui/button'
import { ArrowLeft, Trash2 } from 'lucide-react'
import Link from 'next/link'

export default function TrashPage() {
  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      {/* 헤더 */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center space-x-4">
          <Link href="/">
            <Button variant="outline" className="flex items-center space-x-2">
              <ArrowLeft className="w-4 h-4" />
              <span>목록으로</span>
            </Button>
          </Link>
          <div className="flex items-center space-x-2">
            <Trash2 className="w-6 h-6 text-gray-600" />
            <h1 className="text-2xl font-bold text-gray-900">휴지통</h1>
          </div>
        </div>
      </div>

      {/* 삭제된 노트 목록 */}
      <div className="space-y-4">
        <div className="text-sm text-gray-600 mb-4">
          삭제된 노트는 30일 후 자동으로 영구 삭제됩니다.
        </div>
        
        <Suspense fallback={<TrashNoteListSkeleton />}>
          <TrashNoteList />
        </Suspense>
      </div>
    </div>
  )
}
