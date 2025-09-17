// components/notes/summary-section.tsx
// 노트 요약 표시 및 관리 섹션 컴포넌트
// AI 생성 요약을 표시하고 재생성 기능을 제공
// 관련 파일: components/notes/generate-summary-button.tsx, lib/notes/summary-actions.ts

'use client'

import { useState, useEffect, useCallback } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { GenerateSummaryButton } from './generate-summary-button'
import { RegenerateSummaryButton } from './regenerate-summary-button'
import { EditSummaryButton } from './edit-summary-button'
import { SummaryEditForm } from './summary-edit-form'
import { getNoteSummary, deleteNoteSummary } from '@/lib/notes/summary-actions'
import { Loader2, Trash2, AlertCircle, CheckCircle, Edit3 } from 'lucide-react'

interface SummarySectionProps {
  noteId: string
}

export function SummarySection({ noteId }: SummarySectionProps) {
  const [summary, setSummary] = useState<string[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [isEditing, setIsEditing] = useState(false)
  const [isEdited, setIsEdited] = useState(false)

  const loadExistingSummary = useCallback(async () => {
    setIsLoading(true)
    setError(null)
    
    try {
      const result = await getNoteSummary(noteId)
      
      if (result.success) {
        setSummary(result.summary || [])
        // 편집 여부 확인 (model이 'manual-edit'인지 확인)
        setIsEdited(false) // 기본값, 실제로는 DB에서 확인해야 함
      } else {
        setError(result.error || '요약을 불러올 수 없습니다.')
      }
    } catch (error) {
      setError('요약을 불러오는 중 오류가 발생했습니다.')
    } finally {
      setIsLoading(false)
    }
  }, [noteId])

  // 기존 요약 로드
  useEffect(() => {
    loadExistingSummary()
  }, [noteId, loadExistingSummary])

  const handleSummaryGenerated = (newSummary: string[]) => {
    setSummary(newSummary)
    setError(null)
    setSuccess('요약이 성공적으로 생성되었습니다.')
    
    // 성공 메시지 3초 후 자동 제거
    setTimeout(() => setSuccess(null), 3000)
  }

  const handleSummaryRegenerated = (newSummary: string[]) => {
    setSummary(newSummary)
    setError(null)
    setSuccess('요약이 성공적으로 재생성되었습니다.')
    setIsEdited(false) // 재생성 시 편집 상태 초기화
    
    // 성공 메시지 3초 후 자동 제거
    setTimeout(() => setSuccess(null), 3000)
  }

  const handleSummaryEdited = (newSummary: string[]) => {
    setSummary(newSummary)
    setError(null)
    setSuccess('요약이 성공적으로 편집되었습니다.')
    setIsEdited(true)
    setIsEditing(false)
    
    // 성공 메시지 3초 후 자동 제거
    setTimeout(() => setSuccess(null), 3000)
  }

  const handleEditModeChange = (editing: boolean) => {
    setIsEditing(editing)
    if (!editing) {
      setError(null)
    }
  }

  const handleError = (errorMessage: string) => {
    setError(errorMessage)
    setSuccess(null)
  }


  const handleDeleteSummary = async () => {
    try {
      const result = await deleteNoteSummary(noteId)
      
      if (result.success) {
        setSummary([])
        setSuccess('요약이 삭제되었습니다.')
        setTimeout(() => setSuccess(null), 3000)
      } else {
        setError(result.error || '요약 삭제에 실패했습니다.')
      }
    } catch (error) {
      setError('요약 삭제 중 오류가 발생했습니다.')
    }
  }

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Loader2 className="h-5 w-5 animate-spin" />
            AI 요약
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-sm text-muted-foreground">
            요약을 불러오는 중...
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <CheckCircle className="h-5 w-5 text-green-500" />
            AI 요약
            {isEdited && (
              <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded-full">
                수동 편집됨
              </span>
            )}
          </CardTitle>
          <div className="flex gap-2">
            {summary.length > 0 && !isEditing && (
              <>
                <EditSummaryButton
                  noteId={noteId}
                  onEditModeChange={handleEditModeChange}
                />
                <RegenerateSummaryButton
                  noteId={noteId}
                  onSummaryRegenerated={handleSummaryRegenerated}
                  onError={handleError}
                />
                <Button
                  onClick={handleDeleteSummary}
                  variant="outline"
                  size="sm"
                  className="gap-2 text-red-600 hover:text-red-700"
                >
                  <Trash2 className="h-4 w-4" />
                  삭제
                </Button>
              </>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* 에러 메시지 */}
        {error && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {/* 성공 메시지 */}
        {success && (
          <Alert className="border-green-200 bg-green-50">
            <CheckCircle className="h-4 w-4 text-green-600" />
            <AlertDescription className="text-green-800">{success}</AlertDescription>
          </Alert>
        )}

        {/* 요약 내용 */}
        {summary.length > 0 ? (
          <div className="space-y-2">
            {isEditing ? (
              <SummaryEditForm
                noteId={noteId}
                initialSummary={summary}
                onSummaryEdited={handleSummaryEdited}
                onCancel={() => handleEditModeChange(false)}
                onError={handleError}
              />
            ) : (
              <ul className="space-y-2">
                {summary.map((point, index) => (
                  <li key={index} className="flex items-start gap-2">
                    <span className="text-green-500 mt-1">•</span>
                    <span className="text-sm">{point}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        ) : (
          <div className="text-center py-8">
            <div className="text-muted-foreground mb-4">
              아직 생성된 요약이 없습니다.
            </div>
            <GenerateSummaryButton
              noteId={noteId}
              onSummaryGenerated={handleSummaryGenerated}
              onError={handleError}
            />
          </div>
        )}
      </CardContent>
    </Card>
  )
}
