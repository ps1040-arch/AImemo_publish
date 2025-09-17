// components/notes/delete-note-dialog.tsx
// 노트 삭제 확인 다이얼로그 컴포넌트
// 삭제 확인 및 실제 삭제 작업을 처리
// 관련 파일: components/notes/note-detail.tsx, lib/notes/actions.ts

'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { deleteNote } from '@/lib/notes/actions'
import { Trash2, Loader2 } from 'lucide-react'

interface DeleteNoteDialogProps {
  noteId: string
  noteTitle: string
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
}

export function DeleteNoteDialog({
  noteId,
  noteTitle,
  open,
  onOpenChange,
  onSuccess
}: DeleteNoteDialogProps) {
  const [isDeleting, setIsDeleting] = useState(false)

  const handleDelete = async () => {
    setIsDeleting(true)
    
    try {
      const result = await deleteNote(noteId)
      
      if (result.success) {
        onSuccess()
        onOpenChange(false)
      } else {
        // 에러 처리 (실제 앱에서는 토스트나 알림을 사용)
        console.error('노트 삭제 실패:', result.error)
        alert('노트 삭제에 실패했습니다: ' + result.error)
      }
    } catch (error) {
      console.error('노트 삭제 오류:', error)
      alert('노트 삭제 중 오류가 발생했습니다.')
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2">
            <Trash2 className="w-5 h-5 text-red-500" />
            <span>노트 삭제</span>
          </DialogTitle>
          <DialogDescription>
            정말로 이 노트를 삭제하시겠습니까?
            <br />
            <strong className="break-words overflow-wrap-anywhere word-break-word">&ldquo;{noteTitle}&rdquo;</strong>
            <br />
            <span className="text-red-600 font-medium">
              이 작업은 되돌릴 수 없습니다.
            </span>
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="flex-col sm:flex-row gap-2">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isDeleting}
            className="w-full sm:w-auto"
          >
            취소
          </Button>
          <Button
            variant="destructive"
            onClick={handleDelete}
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
                삭제
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
