// components/notes/regenerate-confirmation-dialog.tsx
// AI 결과 재생성 확인 다이얼로그 컴포넌트
// 사용자가 재생성을 확인할 수 있는 다이얼로그를 제공
// 관련 파일: components/ui/dialog.tsx, components/notes/summary-section.tsx, components/notes/tag-section.tsx

'use client'

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { AlertTriangle, RefreshCw } from 'lucide-react'

interface RegenerateConfirmationDialogProps {
  isOpen: boolean
  onClose: () => void
  onConfirm: () => void
  type: 'summary' | 'tags'
  isLoading?: boolean
}

export function RegenerateConfirmationDialog({
  isOpen,
  onClose,
  onConfirm,
  type,
  isLoading = false
}: RegenerateConfirmationDialogProps) {
  const handleConfirm = () => {
    onConfirm()
    onClose()
  }

  const typeText = type === 'summary' ? '요약' : '태그'

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-amber-500" />
            {typeText} 재생성 확인
          </DialogTitle>
          <DialogDescription>
            기존 {typeText}을(를) 삭제하고 새로운 {typeText}을(를) 생성합니다.
            <br />
            <span className="text-amber-600 font-medium">
              이 작업은 되돌릴 수 없습니다.
            </span>
          </DialogDescription>
        </DialogHeader>
        
        <div className="py-4">
          <div className="flex items-center gap-3 p-4 bg-amber-50 border border-amber-200 rounded-lg">
            <RefreshCw className="h-5 w-5 text-amber-600" />
            <div className="text-sm text-amber-800">
              <p className="font-medium">재생성 시 주의사항:</p>
              <ul className="mt-2 space-y-1 text-xs">
                <li>• 기존 {typeText}이(가) 완전히 삭제됩니다</li>
                <li>• 새로운 {typeText}이(가) AI에 의해 생성됩니다</li>
                <li>• 생성 시간이 업데이트됩니다</li>
                <li>• 네트워크 상태에 따라 시간이 걸릴 수 있습니다</li>
              </ul>
            </div>
          </div>
        </div>

        <DialogFooter className="gap-2 sm:gap-0">
          <Button
            variant="outline"
            onClick={onClose}
            disabled={isLoading}
          >
            취소
          </Button>
          <Button
            onClick={handleConfirm}
            disabled={isLoading}
            className="bg-amber-600 hover:bg-amber-700"
          >
            {isLoading ? (
              <>
                <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                재생성 중...
              </>
            ) : (
              <>
                <RefreshCw className="h-4 w-4 mr-2" />
                {typeText} 재생성
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
