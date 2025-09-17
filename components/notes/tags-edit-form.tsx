// components/notes/tags-edit-form.tsx
// 태그 편집 폼 컴포넌트
// AI 생성 태그를 개별적으로 편집할 수 있는 폼 제공
// 관련 파일: components/notes/edit-tags-button.tsx, lib/notes/tag-actions.ts

'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Check, X, Plus, AlertCircle } from 'lucide-react'
import { editTags } from '@/lib/notes/tag-actions'

interface TagsEditFormProps {
  noteId: string
  initialTags: string[]
  onTagsEdited: (newTags: string[]) => void
  onCancel: () => void
  onError: (error: string) => void
}

export function TagsEditForm({ 
  noteId, 
  initialTags, 
  onTagsEdited, 
  onCancel, 
  onError 
}: TagsEditFormProps) {
  const [tags, setTags] = useState<string[]>([])
  const [newTag, setNewTag] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  const [validationError, setValidationError] = useState<string | null>(null)

  // 초기 태그 설정
  useEffect(() => {
    setTags([...initialTags])
  }, [initialTags])

  const validateTags = (tagList: string[]): string | null => {
    if (tagList.length > 6) {
      return '태그는 최대 6개까지만 가능합니다.'
    }
    
    for (const tag of tagList) {
      if (tag.length < 1) {
        return '태그는 1자 이상이어야 합니다.'
      }
      if (tag.length > 20) {
        return '각 태그는 20자 이하여야 합니다.'
      }
      if (!/^[가-힣a-zA-Z0-9\s_-]+$/.test(tag)) {
        return '태그는 한글, 영문, 숫자, 공백, 하이픈, 언더스코어만 사용할 수 있습니다.'
      }
    }
    
    return null
  }

  const addTag = () => {
    const trimmedTag = newTag.trim()
    if (!trimmedTag) return
    
    if (tags.includes(trimmedTag)) {
      setValidationError('이미 존재하는 태그입니다.')
      return
    }
    
    const newTags = [...tags, trimmedTag]
    const error = validateTags(newTags)
    if (error) {
      setValidationError(error)
      return
    }
    
    setTags(newTags)
    setNewTag('')
    setValidationError(null)
  }

  const removeTag = (tagToRemove: string) => {
    setTags(tags.filter(tag => tag !== tagToRemove))
    setValidationError(null)
  }

  const handleSave = async () => {
    const error = validateTags(tags)
    if (error) {
      setValidationError(error)
      return
    }

    setValidationError(null)
    setIsSaving(true)

    try {
      const result = await editTags(noteId, tags)

      if (result.success) {
        onTagsEdited(tags)
      } else {
        onError(result.error || '태그 편집에 실패했습니다.')
      }
    } catch (error) {
      onError('태그 편집 중 오류가 발생했습니다.')
    } finally {
      setIsSaving(false)
    }
  }

  const handleCancel = () => {
    setTags([...initialTags])
    setNewTag('')
    setValidationError(null)
    onCancel()
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      addTag()
    }
  }

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <label className="text-sm font-medium">태그 편집</label>
        
        {/* 기존 태그 표시 */}
        <div className="flex flex-wrap gap-2">
          {tags.map((tag, index) => (
            <div
              key={`${tag}-${index}`}
              className="inline-flex items-center gap-1 px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm"
            >
              <span>{tag}</span>
              <Button
                variant="ghost"
                size="sm"
                className="h-4 w-4 p-0 hover:bg-blue-300"
                onClick={() => removeTag(tag)}
                disabled={isSaving}
              >
                <X className="h-3 w-3" />
              </Button>
            </div>
          ))}
        </div>

        {/* 새 태그 추가 */}
        <div className="flex gap-2">
          <Input
            value={newTag}
            onChange={(e) => {
              setNewTag(e.target.value)
              setValidationError(null)
            }}
            onKeyDown={handleKeyDown}
            placeholder="새 태그 입력..."
            disabled={isSaving}
            maxLength={20}
          />
          <Button
            onClick={addTag}
            size="sm"
            disabled={isSaving || !newTag.trim()}
            className="gap-2"
          >
            <Plus className="h-4 w-4" />
            추가
          </Button>
        </div>
        
        <p className="text-xs text-muted-foreground">
          최대 6개까지 태그를 추가할 수 있습니다. (각 태그는 20자 이하)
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
          disabled={isSaving}
          className="gap-2"
        >
          <Check className="h-4 w-4" />
          {isSaving ? '저장 중...' : '저장'}
        </Button>
      </div>
    </div>
  )
}
