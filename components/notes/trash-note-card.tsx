// components/notes/trash-note-card.tsx
// 휴지통에 있는 개별 삭제된 노트를 표시하는 카드 컴포넌트
// 복구 및 영구 삭제 버튼을 포함
// 관련 파일: components/notes/trash-note-list.tsx, lib/notes/actions.ts

'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { formatDistanceToNow } from 'date-fns'
import { ko } from 'date-fns/locale'
import { 
  RotateCcw, 
  Trash2, 
  Calendar, 
  Clock, 
  Loader2,
  AlertTriangle
} from 'lucide-react'
import { restoreNote, permanentDeleteNote } from '@/lib/notes/actions'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'

interface DeletedNote {
  id: string
  title: string
  content: string | null
  createdAt: Date | null
  updatedAt: Date | null
  deletedAt: Date | null
}

interface TrashNoteCardProps {
  note: DeletedNote
  onRestored: (noteId: string) => void
  onPermanentlyDeleted: (noteId: string) => void
}

export function TrashNoteCard({ 
  note, 
  onRestored, 
  onPermanentlyDeleted 
}: TrashNoteCardProps) {
  const [isRestoring, setIsRestoring] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)

  // 날짜 포맷팅
  const deletedDate = note.deletedAt ? formatDistanceToNow(note.deletedAt, { 
    addSuffix: true, 
    locale: ko 
  }) : '알 수 없음'

  const createdDate = note.createdAt ? formatDistanceToNow(note.createdAt, { 
    addSuffix: true, 
    locale: ko 
  }) : '알 수 없음'

  // 30일 경과 여부 확인
  const isExpired = note.deletedAt && 
    (Date.now() - note.deletedAt.getTime()) > (30 * 24 * 60 * 60 * 1000)

  const handleRestore = async () => {
    setIsRestoring(true)
    
    try {
      const result = await restoreNote(note.id)
      
      if (result.success) {
        onRestored(note.id)
      } else {
        console.error('노트 복구 실패:', result.error)
        alert('노트 복구에 실패했습니다: ' + result.error)
      }
    } catch (error) {
      console.error('노트 복구 오류:', error)
      alert('노트 복구 중 오류가 발생했습니다.')
    } finally {
      setIsRestoring(false)
    }
  }

  const handlePermanentDelete = async () => {
    setIsDeleting(true)
    
    try {
      const result = await permanentDeleteNote(note.id)
      
      if (result.success) {
        onPermanentlyDeleted(note.id)
        setShowDeleteDialog(false)
      } else {
        console.error('노트 영구 삭제 실패:', result.error)
        alert('노트 영구 삭제에 실패했습니다: ' + result.error)
      }
    } catch (error) {
      console.error('노트 영구 삭제 오류:', error)
      alert('노트 영구 삭제 중 오류가 발생했습니다.')
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <>
      <Card className={`transition-all duration-200 hover:shadow-md ${isExpired ? 'border-orange-200 bg-orange-50' : ''}`}>
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between">
            <CardTitle className="text-lg font-semibold text-gray-900 break-words pr-4 hyphens-auto leading-tight overflow-wrap-anywhere word-break-word">
              {note.title}
            </CardTitle>
            {isExpired && (
              <div className="flex items-center text-orange-600 text-sm">
                <AlertTriangle className="w-4 h-4 mr-1" />
                <span>만료됨</span>
              </div>
            )}
          </div>
          
          {/* 메타데이터 */}
          <div className="flex flex-col sm:flex-row gap-2 text-sm text-gray-500">
            <div className="flex items-center">
              <Calendar className="w-4 h-4 mr-2" />
              <span>생성: {createdDate}</span>
            </div>
            <div className="flex items-center">
              <Clock className="w-4 h-4 mr-2" />
              <span>삭제: {deletedDate}</span>
            </div>
          </div>
        </CardHeader>
        
        <CardContent className="pt-0">
          {/* 노트 미리보기 */}
          <div className="text-gray-600 text-sm mb-4">
            <div className="line-clamp-3 whitespace-pre-wrap break-words overflow-wrap-anywhere word-break-word">
              {note.content || '내용이 없습니다.'}
            </div>
          </div>
          
          {/* 액션 버튼들 */}
          <div className="flex flex-col sm:flex-row gap-2 justify-end">
            <Button
              variant="outline"
              onClick={handleRestore}
              disabled={isRestoring || isDeleting}
              className="flex items-center space-x-2"
            >
              {isRestoring ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>복구 중...</span>
                </>
              ) : (
                <>
                  <RotateCcw className="w-4 h-4" />
                  <span>복구</span>
                </>
              )}
            </Button>
            
            <Button
              variant="destructive"
              onClick={() => setShowDeleteDialog(true)}
              disabled={isRestoring || isDeleting}
              className="flex items-center space-x-2"
            >
              {isDeleting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>삭제 중...</span>
                </>
              ) : (
                <>
                  <Trash2 className="w-4 h-4" />
                  <span>완전 삭제</span>
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* 영구 삭제 확인 다이얼로그 */}
      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center space-x-2">
              <Trash2 className="w-5 h-5 text-red-500" />
              <span>완전 삭제</span>
            </DialogTitle>
            <DialogDescription>
              정말로 이 노트를 영구 삭제하시겠습니까?
              <br />
              <strong className="break-words overflow-wrap-anywhere word-break-word">&ldquo;{note.title}&rdquo;</strong>
              <br />
              <span className="text-red-600 font-medium">
                이 작업은 되돌릴 수 없습니다.
              </span>
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="flex-col sm:flex-row gap-2">
            <Button
              variant="outline"
              onClick={() => setShowDeleteDialog(false)}
              disabled={isDeleting}
              className="w-full sm:w-auto"
            >
              취소
            </Button>
            <Button
              variant="destructive"
              onClick={handlePermanentDelete}
              disabled={isDeleting}
              className="w-full sm:w-auto"
            >
              {isDeleting ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  삭제 중...
                </>
              ) : (
                <>
                  <Trash2 className="w-4 h-4 mr-2" />
                  완전 삭제
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
