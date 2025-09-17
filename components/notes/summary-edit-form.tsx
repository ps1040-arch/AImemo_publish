// components/notes/summary-edit-form.tsx
// 요약 편집 폼 컴포넌트
// AI 생성 요약을 인라인으로 편집할 수 있는 폼 제공
// 관련 파일: components/notes/edit-summary-button.tsx, lib/notes/summary-actions.ts

'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Check, X, AlertCircle } from 'lucide-react'
import { editSummary } from '@/lib/notes/summary-actions'

interface SummaryEditFormProps {
  noteId: string
  initialSummary: string[]
  onSummaryEdited: (newSummary: string[]) => void
  onCancel: () => void
  onError: (error: string) => void
}

export function SummaryEditForm({ 
  noteId, 
  initialSummary, 
  onSummaryEdited, 
  onCancel, 
  onError 
}: SummaryEditFormProps) {
  const [summaryText, setSummaryText] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  const [validationError, setValidationError] = useState<string | null>(null)

  // 초기 요약을 텍스트로 변환
  useEffect(() => {
    setSummaryText(initialSummary.join('\n'))
  }, [initialSummary])

  const validateSummary = (text: string): string | null => {
    const lines = text.split('\n').filter(line => line.trim().length > 0)
    
    if (lines.length < 3) {
      return '요약은 최소 3개 이상의 항목이 필요합니다.'
    }
    
    if (lines.length > 10) {
      return '요약은 최대 10개 항목까지만 가능합니다.'
    }
    
    const maxLength = 200
    for (const line of lines) {
      if (line.length > maxLength) {
        return `각 요약 항목은 ${maxLength}자 이하여야 합니다.`
      }
    }
    
    return null
  }

  const handleSave = async () => {
    const error = validateSummary(summaryText)
    if (error) {
      setValidationError(error)
      return
    }

    setValidationError(null)
    setIsSaving(true)

    try {
      const lines = summaryText.split('\n').filter(line => line.trim().length > 0)
      const result = await editSummary(noteId, lines)

      if (result.success) {
        onSummaryEdited(lines)
      } else {
        onError(result.error || '요약 편집에 실패했습니다.')
      }
    } catch (error) {
      onError('요약 편집 중 오류가 발생했습니다.')
    } finally {
      setIsSaving(false)
    }
  }

  const handleCancel = () => {
    setSummaryText(initialSummary.join('\n'))
    setValidationError(null)
    onCancel()
  }

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <label htmlFor="summary-edit" className="text-sm font-medium">
          요약 편집
        </label>
        <Textarea
          id="summary-edit"
          value={summaryText}
          onChange={(e) => {
            setSummaryText(e.target.value)
            setValidationError(null)
          }}
          placeholder="각 항목을 새 줄로 구분하여 입력하세요..."
          className="min-h-[120px] resize-none"
          disabled={isSaving}
        />
        <p className="text-xs text-muted-foreground">
          각 항목을 새 줄로 구분하여 입력하세요. (최소 3개, 최대 10개 항목)
        </p>
      </div>

      {validationError && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{validationError}</AlertDescription>
        </Alert>
      )}

      <div className="flex gap-2 justify-end">
        <Button
          onClick={handleCancel}
          variant="outline"
          size="sm"
          disabled={isSaving}
          className="gap-2"
        >
          <X className="h-4 w-4" />
          취소
        </Button>
        <Button
          onClick={handleSave}
          size="sm"
          disabled={isSaving || summaryText.trim() === ''}
          className="gap-2"
        >
          <Check className="h-4 w-4" />
          {isSaving ? '저장 중...' : '저장'}
        </Button>
      </div>
    </div>
  )
}
