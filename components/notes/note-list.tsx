// components/notes/note-list.tsx
// 노트 목록을 표시하는 메인 컴포넌트
// 페이지네이션, 로딩 상태, 빈 상태 처리
// 관련 파일: components/notes/note-card.tsx, components/ui/pagination.tsx, lib/notes/actions.ts

import { NoteCard } from './note-card'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { getNotes } from '@/lib/notes/actions'
import { NoteListClient } from './note-list-client'
import { PenTool, Plus, AlertCircle } from 'lucide-react'
import Link from 'next/link'

interface NoteListProps {
  initialPage?: number
  className?: string
}

export async function NoteList({ initialPage = 1, className }: NoteListProps) {
  // 서버에서 노트 목록 조회
  const result = await getNotes({ page: initialPage, limit: 10 })

  // 에러 상태
  if (!result.success) {
    return (
      <div className={className}>
        <Card>
          <CardHeader>
            <CardTitle>내 노트</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-center py-12">
              <AlertCircle className="w-16 h-16 text-red-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                노트를 불러올 수 없습니다
              </h3>
              <p className="text-gray-500 mb-6">
                {result.error || '알 수 없는 오류가 발생했습니다.'}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  const notes = result.data

  // 빈 상태
  if (!notes || notes.notes.length === 0) {
    return (
      <div className={className}>
        <Card>
          <CardHeader>
            <CardTitle>내 노트</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-center py-12">
              <PenTool className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                아직 작성된 노트가 없습니다
              </h3>
              <p className="text-gray-500 mb-6">
                첫 번째 노트를 작성해보세요
              </p>
              <Link href="/notes/new">
                <Button>
                  <Plus className="w-4 h-4 mr-2" />
                  노트 작성하기
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  // 노트 목록 표시
  return (
    <div className={className}>
      <Card>
        <CardHeader>
          <CardTitle>내 노트</CardTitle>
        </CardHeader>
        <CardContent>
          {/* 노트 목록 */}
          <div className="space-y-4 mb-6">
            {notes.notes.map((note) => (
              <NoteCard
                key={note.id}
                id={note.id}
                title={note.title}
                content={note.content}
                createdAt={note.createdAt}
                updatedAt={note.updatedAt}
              />
            ))}
          </div>

          {/* 페이지네이션 (클라이언트 컴포넌트) */}
          <NoteListClient
            currentPage={notes.pagination.currentPage}
            totalPages={notes.pagination.totalPages}
            totalItems={notes.pagination.totalItems}
            itemsPerPage={notes.pagination.itemsPerPage}
          />
        </CardContent>
      </Card>
    </div>
  )
}
