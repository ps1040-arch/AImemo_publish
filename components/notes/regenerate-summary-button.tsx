// components/notes/regenerate-summary-button.tsx
// 요약 재생성 버튼 컴포넌트
// AI 요약을 재생성하는 기능을 제공하는 버튼 컴포넌트
// 관련 파일: lib/notes/summary-actions.ts, components/notes/regenerate-confirmation-dialog.tsx

'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { RegenerateConfirmationDialog } from './regenerate-confirmation-dialog'
import { regenerateSummary } from '@/lib/notes/summary-actions'
import { useAITask } from '@/lib/ai/use-ai-status'
import { RefreshCw, Loader2 } from 'lucide-react'

interface RegenerateSummaryButtonProps {
  noteId: string
  onSummaryRegenerated: (summary: string[]) => void
  onError: (error: string) => void
  disabled?: boolean
  className?: string
}

export function RegenerateSummaryButton({
  noteId,
  onSummaryRegenerated,
  onError,
  disabled = false,
  className = ''
}: RegenerateSummaryButtonProps) {
  const [showDialog, setShowDialog] = useState(false)
  const [isRegenerating, setIsRegenerating] = useState(false)

  // AI 작업 실행 훅
  const aiTask = useAITask(
    async () => {
      const result = await regenerateSummary(noteId)
      
      if (!result.success) {
        throw new Error(result.error || '요약 재생성에 실패했습니다.')
      }
      
      return result
    },
    {
      timeoutMs: 30000, // 30초 타임아웃
      showProgress: true
    }
  )

  const handleRegenerate = async () => {
    try {
      setIsRegenerating(true)
      
      const result = await aiTask.execute()
      
      if (result && result.summary) {
        onSummaryRegenerated(result.summary)
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : '요약 재생성 중 오류가 발생했습니다.'
      onError(errorMessage)
    } finally {
      setIsRegenerating(false)
    }
  }

  const handleDialogConfirm = () => {
    handleRegenerate()
  }

  const handleDialogClose = () => {
    if (!isRegenerating) {
      setShowDialog(false)
    }
  }

  return (
    <>
      <Button
        onClick={() => setShowDialog(true)}
        disabled={disabled || isRegenerating}
        variant="outline"
        size="sm"
        className={`gap-2 ${className}`}
      >
        {isRegenerating ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <RefreshCw className="h-4 w-4" />
        )}
        재생성
      </Button>

      <RegenerateConfirmationDialog
        isOpen={showDialog}
        onClose={handleDialogClose}
        onConfirm={handleDialogConfirm}
        type="summary"
        isLoading={isRegenerating}
      />
    </>
  )
}
