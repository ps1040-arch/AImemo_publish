// components/notes/note-edit-form.tsx
// 노트 수정을 위한 폼 컴포넌트
// 자동 저장, 오프라인 상태 표시, 저장 상태 인디케이터 포함
// 관련 파일: lib/notes/auto-save.ts, lib/notes/actions.ts, components/ui/button.tsx

'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ArrowLeft, Save, X, Wifi, WifiOff, Loader2, CheckCircle, AlertCircle, Sparkles } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { updateNote } from '@/lib/notes/actions'
import { AutoSaveManager, type AutoSaveState, type AutoSaveData } from '@/lib/notes/auto-save'

interface NoteEditFormProps {
  note: {
    id: string
    title: string
    content: string | null
    createdAt: Date | null
    updatedAt: Date | null
  }
}

export function NoteEditForm({ note }: NoteEditFormProps) {
  const router = useRouter()
  const [title, setTitle] = useState(note.title)
  const [content, setContent] = useState(note.content || '')
  const [autoGenerateSummary, setAutoGenerateSummary] = useState(false)
  const [autoSaveState, setAutoSaveState] = useState<AutoSaveState>({
    isSaving: false,
    isOnline: true,
    lastSaved: null,
    hasUnsavedChanges: false
  })
  const [showCancelDialog, setShowCancelDialog] = useState(false)
  const autoSaveManagerRef = useRef<AutoSaveManager | null>(null)

  // 자동 저장 콜백
  const handleAutoSave = useCallback(async (data: AutoSaveData): Promise<boolean> => {
    try {
      const result = await updateNote(note.id, {
        title: data.title,
        content: data.content,
        autoGenerateSummary: false // 자동 저장 시에는 요약 생성하지 않음
      })
      return result.success
    } catch (error) {
      console.error('자동 저장 실패:', error)
      return false
    }
  }, [note.id])

  // 상태 변경 콜백
  const handleStateChange = useCallback((state: AutoSaveState) => {
    setAutoSaveState(state)
  }, [])

  // 컴포넌트 마운트 시 자동 저장 매니저 초기화
  useEffect(() => {
    autoSaveManagerRef.current = new AutoSaveManager(
      note.id,
      handleAutoSave,
      handleStateChange
    )

    // 로컬 스토리지에서 복원
    const restoredData = autoSaveManagerRef.current.restoreFromLocalStorage()
    if (restoredData) {
      setTitle(restoredData.title)
      setContent(restoredData.content)
    }

    return () => {
      if (autoSaveManagerRef.current) {
        autoSaveManagerRef.current.destroy()
      }
    }
  }, [note.id, handleAutoSave, handleStateChange])

  // 데이터 변경 시 자동 저장
  useEffect(() => {
    if (autoSaveManagerRef.current) {
      autoSaveManagerRef.current.updateData(title, content)
    }
  }, [title, content])

  // 저장 상태 아이콘
  const getSaveStatusIcon = () => {
    if (autoSaveState.isSaving) {
      return <Loader2 className="w-4 h-4 animate-spin text-blue-500" />
    }
    
    if (autoSaveState.lastSaved && !autoSaveState.hasUnsavedChanges) {
      return <CheckCircle className="w-4 h-4 text-green-500" />
    }
    
    if (autoSaveState.hasUnsavedChanges) {
      return <AlertCircle className="w-4 h-4 text-orange-500" />
    }
    
    return null
  }

  // 저장 상태 텍스트
  const getSaveStatusText = () => {
    if (autoSaveState.isSaving) {
      return '저장 중...'
    }
    
    if (autoSaveState.lastSaved && !autoSaveState.hasUnsavedChanges) {
      return '저장됨'
    }
    
    if (autoSaveState.hasUnsavedChanges) {
      return '저장되지 않음'
    }
    
    return ''
  }

  // 최종 저장
  const handleSave = async () => {
    if (!autoSaveManagerRef.current) return

    try {
      // 수동 저장 시에는 AI 요약 생성 옵션을 포함
      const result = await updateNote(note.id, {
        title,
        content,
        autoGenerateSummary
      })
      
      if (result.success) {
        // 로컬 스토리지 정리
        autoSaveManagerRef.current.clearLocalStorage()
        // 상세 페이지로 이동
        router.push(`/notes/${note.id}`)
      } else {
        // 저장 실패 시 사용자에게 알림
        alert('저장에 실패했습니다. 다시 시도해주세요.')
      }
    } catch (error) {
      console.error('저장 중 오류 발생:', error)
      alert('저장 중 오류가 발생했습니다. 다시 시도해주세요.')
    }
  }

  // 취소
  const handleCancel = () => {
    if (autoSaveState.hasUnsavedChanges) {
      setShowCancelDialog(true)
    } else {
      router.push(`/notes/${note.id}`)
    }
  }

  // 취소 확인
  const handleCancelConfirm = () => {
    if (autoSaveManagerRef.current) {
      autoSaveManagerRef.current.clearLocalStorage()
    }
    router.push(`/notes/${note.id}`)
  }

  return (
    <>
      <div className="space-y-6">
        {/* 헤더 */}
        <div className="flex items-center justify-between">
          <Button
            variant="outline"
            onClick={handleCancel}
            className="flex items-center space-x-2"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>취소</span>
          </Button>

          {/* 저장 상태 표시 */}
          <div className="flex items-center space-x-2 text-sm">
            <div className="flex items-center space-x-1">
              {autoSaveState.isOnline ? (
                <Wifi className="w-4 h-4 text-green-500" />
              ) : (
                <WifiOff className="w-4 h-4 text-red-500" />
              )}
              <span className={autoSaveState.isOnline ? 'text-green-600' : 'text-red-600'}>
                {autoSaveState.isOnline ? '온라인' : '오프라인'}
              </span>
            </div>
            
            <div className="flex items-center space-x-1">
              {getSaveStatusIcon()}
              <span className="text-gray-600">{getSaveStatusText()}</span>
            </div>
          </div>
        </div>

        {/* 노트 수정 폼 */}
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl font-bold text-gray-900">
              노트 수정
            </CardTitle>
          </CardHeader>
          
          <CardContent className="space-y-6">
            {/* 제목 입력 */}
            <div className="space-y-2">
              <label htmlFor="title" className="text-sm font-medium text-gray-700">
                제목
              </label>
              <Input
                id="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="노트 제목을 입력하세요"
                className="text-lg break-words overflow-wrap-anywhere word-break-word"
              />
            </div>

            {/* 내용 입력 */}
            <div className="space-y-2">
              <label htmlFor="content" className="text-sm font-medium text-gray-700">
                내용
              </label>
              <Textarea
                id="content"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="노트 내용을 입력하세요"
                className="min-h-[400px] resize-none break-words overflow-wrap-anywhere word-break-word"
              />
            </div>

            {/* AI 요약 자동 생성 옵션 */}
            <div className="space-y-2">
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="autoGenerateSummary"
                  checked={autoGenerateSummary}
                  onChange={(e) => setAutoGenerateSummary(e.target.checked)}
                  className="rounded border-gray-300"
                />
                <label htmlFor="autoGenerateSummary" className="flex items-center gap-2 text-sm font-medium text-gray-700">
                  <Sparkles className="h-4 w-4 text-blue-500" />
                  AI 요약 자동 생성
                </label>
              </div>
              <p className="text-xs text-gray-500 ml-6">
                저장 시 기존 요약을 삭제하고 새로운 AI 요약을 생성합니다.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* 액션 버튼들 */}
        <div className="flex flex-col sm:flex-row gap-3 justify-end">
          <Button
            variant="outline"
            onClick={handleCancel}
            className="flex items-center space-x-2"
          >
            <X className="w-4 h-4" />
            <span>취소</span>
          </Button>
          
          <Button
            onClick={handleSave}
            disabled={autoSaveState.isSaving}
            className="flex items-center space-x-2"
          >
            {autoSaveState.isSaving ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            <span>저장</span>
          </Button>
        </div>
      </div>

      {/* 취소 확인 다이얼로그 */}
      {showCancelDialog && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              변경사항이 있습니다
            </h3>
            <p className="text-gray-600 mb-6">
              저장되지 않은 변경사항이 있습니다. 정말 취소하시겠습니까?
            </p>
            <div className="flex gap-3 justify-end">
              <Button
                variant="outline"
                onClick={() => setShowCancelDialog(false)}
              >
                계속 편집
              </Button>
              <Button
                variant="destructive"
                onClick={handleCancelConfirm}
              >
                취소
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
