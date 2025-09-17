// components/notes/generate-tags-button.tsx
// AI 태그 생성 버튼 컴포넌트 (상태 표시 통합)
// 로딩 상태, 에러 처리, 성공 상태를 포함한 태그 생성 버튼
// 관련 파일: lib/notes/tag-actions.ts, components/ui/button.tsx, components/ai/ai-status-display.tsx

'use client'

import { Button } from '@/components/ui/button'
import { generateTags } from '@/lib/notes/tag-actions'
import { useAIStatus } from '@/lib/ai/use-ai-status'
import { AIStatusDisplay } from '@/components/ai/ai-status-display'
import { Loader2, Tag } from 'lucide-react'

interface GenerateTagsButtonProps {
  noteId: string
  onTagsGenerated?: (tags: string[]) => void
  onError?: (error: string) => void
  disabled?: boolean
  showStatus?: boolean
}

export function GenerateTagsButton({ 
  noteId, 
  onTagsGenerated, 
  onError,
  disabled = false,
  showStatus = true
}: GenerateTagsButtonProps) {
  const aiStatus = useAIStatus({
    timeoutMs: 10000,
    showProgress: true,
    onTimeout: () => {
      onError?.('태그 생성 시간이 초과되었습니다. 다시 시도해주세요.')
    },
    onError: (error) => {
      onError?.(error?.message || '알 수 없는 오류가 발생했습니다.')
    }
  })

  const handleGenerateTags = async () => {
    if (aiStatus.isLoading) return

    try {
      aiStatus.setLoading()
      
      const result = await generateTags(noteId)
      
      if (result.success && result.tags) {
        aiStatus.setSuccess()
        onTagsGenerated?.(result.tags)
      } else {
        aiStatus.setError({
          type: 'api_error',
          message: result.error || '태그 생성에 실패했습니다.'
        })
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : '태그 생성 중 오류가 발생했습니다.'
      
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
    handleGenerateTags()
  }

  const handleDismiss = () => {
    aiStatus.reset()
  }

  return (
    <div className="space-y-2">
      <Button
        onClick={handleGenerateTags}
        disabled={disabled || aiStatus.isLoading}
        variant="outline"
        size="sm"
        className="gap-2"
      >
        {aiStatus.isLoading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            태그 생성 중...
          </>
        ) : (
          <>
            <Tag className="h-4 w-4" />
            AI 태그 생성
          </>
        )}
      </Button>
      
      {showStatus && (
        <AIStatusDisplay
          status={aiStatus.status}
          error={aiStatus.error}
          progress={aiStatus.progress}
          message={aiStatus.isLoading ? 'AI가 태그를 생성하고 있습니다...' : undefined}
          onRetry={handleRetry}
          onDismiss={handleDismiss}
          size="sm"
          variant="minimal"
        />
      )}
    </div>
  )
}
