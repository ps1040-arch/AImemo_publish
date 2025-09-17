// components/notes/note-detail.tsx
// 노트 상세 정보를 표시하는 컴포넌트
// 제목, 본문, 메타데이터 및 액션 버튼들을 포함
// 관련 파일: app/notes/[id]/page.tsx, components/ui/button.tsx

'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { formatDistanceToNow } from 'date-fns'
import { ko } from 'date-fns/locale'
import { Calendar, Edit3, ArrowLeft, Trash2 } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { DeleteNoteDialog } from './delete-note-dialog'
import { SummarySection } from './summary-section'
import { TagSection } from './tag-section'

interface NoteDetailProps {
  note: {
    id: string
    title: string
    content: string | null
    createdAt: Date | null
    updatedAt: Date | null
  }
}

export function NoteDetail({ note }: NoteDetailProps) {
  const router = useRouter()
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)

  // 날짜 포맷팅
  const createdDate = note.createdAt ? formatDistanceToNow(note.createdAt, { 
    addSuffix: true, 
    locale: ko 
  }) : '알 수 없음'
  
  const updatedDate = note.updatedAt ? formatDistanceToNow(note.updatedAt, { 
    addSuffix: true, 
    locale: ko 
  }) : '알 수 없음'

  const isRecentlyUpdated = note.createdAt && note.updatedAt && 
    note.updatedAt.getTime() !== note.createdAt.getTime()

  const handleBackToList = () => {
    router.push('/')
  }

  return (
    <>
      <div className="space-y-6">
        {/* 헤더 - 뒤로가기 버튼 */}
        <div className="flex items-center justify-between">
          <Button
            variant="outline"
            onClick={handleBackToList}
            className="flex items-center space-x-2"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>목록으로</span>
          </Button>
        </div>

        {/* 노트 상세 정보 */}
        <Card>
          <CardHeader className="pb-4">
            <CardTitle className="text-2xl font-bold text-gray-900 break-words hyphens-auto leading-tight overflow-wrap-anywhere word-break-word">
              {note.title}
            </CardTitle>
            
            {/* 메타데이터 */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pt-4 border-t">
              <div className="flex flex-col sm:flex-row gap-4 text-sm text-gray-500">
                <div className="flex items-center">
                  <Calendar className="w-4 h-4 mr-2" />
                  <span>생성: {createdDate}</span>
                </div>
                {isRecentlyUpdated && (
                  <div className="flex items-center">
                    <Edit3 className="w-4 h-4 mr-2" />
                    <span>수정: {updatedDate}</span>
                  </div>
                )}
              </div>
            </div>
          </CardHeader>
          
          <CardContent className="pt-0">
            {/* 노트 본문 */}
            <div className="prose prose-gray max-w-none">
              <div className="whitespace-pre-wrap text-gray-700 leading-relaxed break-words overflow-wrap-anywhere word-break-word">
                {note.content || '내용이 없습니다.'}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* AI 요약 섹션 */}
        <SummarySection noteId={note.id} />

        {/* AI 태그 섹션 */}
        <TagSection noteId={note.id} />

        {/* 액션 버튼들 */}
        <div className="flex flex-col sm:flex-row gap-3 justify-end">
          <Button
            variant="outline"
            onClick={() => router.push(`/notes/${note.id}/edit`)}
            className="flex items-center space-x-2"
          >
            <Edit3 className="w-4 h-4" />
            <span>수정</span>
          </Button>
          
          <Button
            variant="destructive"
            onClick={() => setShowDeleteDialog(true)}
            className="flex items-center space-x-2"
          >
            <Trash2 className="w-4 h-4" />
            <span>삭제</span>
          </Button>
        </div>
      </div>

      {/* 삭제 확인 다이얼로그 */}
      <DeleteNoteDialog
        noteId={note.id}
        noteTitle={note.title}
        open={showDeleteDialog}
        onOpenChange={setShowDeleteDialog}
        onSuccess={() => router.push('/')}
      />
    </>
  )
}
