// components/notes/generate-summary-button.tsx
// AI 요약 생성 버튼 컴포넌트 (상태 표시 통합)
// 노트 상세 페이지에서 요약 생성을 요청하는 버튼
// 관련 파일: components/notes/summary-section.tsx, lib/notes/summary-actions.ts, components/ai/ai-status-display.tsx

'use client'

import { Button } from '@/components/ui/button'
import { generateSummary } from '@/lib/notes/summary-actions'
import { useAIStatus } from '@/lib/ai/use-ai-status'
import { AIStatusDisplay } from '@/components/ai/ai-status-display'
import { Loader2, Sparkles } from 'lucide-react'

interface GenerateSummaryButtonProps {
  noteId: string
  onSummaryGenerated: (summary: string[]) => void
  onError: (error: string) => void
  disabled?: boolean
  showStatus?: boolean
}

export function GenerateSummaryButton({ 
  noteId, 
  onSummaryGenerated, 
  onError, 
  disabled = false,
  showStatus = true
}: GenerateSummaryButtonProps) {
  const aiStatus = useAIStatus({
    timeoutMs: 10000,
    showProgress: true,
    onTimeout: () => {
      onError('요약 생성 시간이 초과되었습니다. 다시 시도해주세요.')
    },
    onError: (error) => {
      onError(error?.message || '알 수 없는 오류가 발생했습니다.')
    }
  })

  const handleGenerateSummary = async () => {
    if (aiStatus.isLoading) return

    try {
      aiStatus.setLoading()
      
      const result = await generateSummary(noteId)
      
      if (result.success && result.summary) {
        aiStatus.setSuccess()
        onSummaryGenerated(result.summary)
      } else {
        aiStatus.setError({
          type: 'api_error',
          message: result.error || '요약 생성에 실패했습니다.'
        })
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : '요약 생성 중 오류가 발생했습니다.'
      
      // 에러 타입 분류
      let errorType: 'api_error' | 'timeout' | 'token_limit' | 'network_error' | 'unknown' = 'unknown'
      if (errorMessage.includes('timeout') || errorMessage.includes('시간 초과')) {
        errorType = 'timeout'
      } else if (errorMessage.includes('token') || errorMessage.includes('토큰')) {
        errorType = 'token_limit'
      } else if (errorMessage.includes('network') || errorMessage.includes('네트워크')) {
        errorType = 'network_error'
      } else if (errorMessage.includes('API') || errorMessage.includes('api')) {
        errorType = 'api_error'
      }

      aiStatus.setError({
        type: errorType,
        message: errorMessage
      })
    }
  }

  const handleRetry = () => {
    aiStatus.reset()
    handleGenerateSummary()
  }

  const handleDismiss = () => {
    aiStatus.reset()
  }

  return (
    <div className="space-y-2">
      <Button
        onClick={handleGenerateSummary}
        disabled={disabled || aiStatus.isLoading}
        variant="outline"
        size="sm"
        className="gap-2"
      >
        {aiStatus.isLoading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            생성 중...
          </>
        ) : (
          <>
            <Sparkles className="h-4 w-4" />
            AI 요약 생성
          </>
        )}
      </Button>
      
      {showStatus && (
        <AIStatusDisplay
          status={aiStatus.status}
          error={aiStatus.error}
          progress={aiStatus.progress}
          message={aiStatus.isLoading ? 'AI가 요약을 생성하고 있습니다...' : undefined}
          onRetry={handleRetry}
          onDismiss={handleDismiss}
          size="sm"
          variant="minimal"
        />
      )}
    </div>
  )
}
