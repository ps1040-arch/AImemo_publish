// components/notes/tag-section.tsx
// 태그 표시 및 관리 섹션 컴포넌트
// 태그 목록 표시, 태그 삭제, 태그 생성 기능을 통합한 섹션
// 관련 파일: components/notes/generate-tags-button.tsx, lib/notes/tag-actions.ts

'use client'

import { useState, useEffect, useCallback } from 'react'
import { getNoteTags, deleteNoteTag } from '@/lib/notes/tag-actions'
import { GenerateTagsButton } from './generate-tags-button'
import { RegenerateTagsButton } from './regenerate-tags-button'
import { EditTagsButton } from './edit-tags-button'
import { TagsEditForm } from './tags-edit-form'
import { Button } from '@/components/ui/button'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { X, Tag } from 'lucide-react'

interface TagSectionProps {
  noteId: string
}

export function TagSection({ noteId }: TagSectionProps) {
  const [tags, setTags] = useState<string[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [isGenerating, setIsGenerating] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const [isEdited, setIsEdited] = useState(false)

  // 태그 조회
  const fetchTags = useCallback(async () => {
    try {
      setIsLoading(true)
      setError(null)
      
      const result = await getNoteTags(noteId)
      
      if (result.success) {
        setTags(result.tags || [])
      } else {
        setError(result.error || '태그를 불러올 수 없습니다.')
      }
    } catch (err) {
      console.error('Fetch tags error:', err)
      setError('태그를 불러오는 중 오류가 발생했습니다.')
    } finally {
      setIsLoading(false)
    }
  }, [noteId])

  // 태그 삭제
  const handleDeleteTag = async (tagToDelete: string) => {
    try {
      const result = await deleteNoteTag(noteId, tagToDelete)
      
      if (result.success) {
        setTags(prev => prev.filter(tag => tag !== tagToDelete))
      } else {
        setError(result.error || '태그 삭제에 실패했습니다.')
      }
    } catch (err) {
      console.error('Delete tag error:', err)
      setError('태그 삭제 중 오류가 발생했습니다.')
    }
  }

  // 태그 생성 완료 처리
  const handleTagsGenerated = (newTags: string[]) => {
    setTags(newTags)
    setIsGenerating(false)
  }

  // 태그 재생성 완료 처리
  const handleTagsRegenerated = (newTags: string[]) => {
    setTags(newTags)
    setIsGenerating(false)
    setIsEdited(false) // 재생성 시 편집 상태 초기화
  }

  // 태그 편집 완료 처리
  const handleTagsEdited = (newTags: string[]) => {
    setTags(newTags)
    setIsEdited(true)
    setIsEditing(false)
  }

  // 편집 모드 변경 처리
  const handleEditModeChange = (editing: boolean) => {
    setIsEditing(editing)
    if (!editing) {
      setError(null)
    }
  }

  // 태그 생성 에러 처리
  const handleGenerationError = (error: string) => {
    setError(error)
    setIsGenerating(false)
  }


  // 초기 로드
  useEffect(() => {
    fetchTags()
  }, [noteId, fetchTags])

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <Tag className="h-5 w-5" />
          <h3 className="text-lg font-semibold">태그</h3>
        </div>
        <div className="flex items-center gap-2">
          <div className="h-8 w-24 bg-gray-200 rounded animate-pulse" />
          <div className="h-8 w-32 bg-gray-200 rounded animate-pulse" />
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Tag className="h-5 w-5" />
          <h3 className="text-lg font-semibold">태그</h3>
          {tags.length > 0 && (
            <span className="text-sm text-gray-500">({tags.length}개)</span>
          )}
          {isEdited && (
            <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded-full">
              수동 편집됨
            </span>
          )}
        </div>
        
        <div className="flex gap-2">
          {tags.length > 0 && !isEditing && (
            <>
              <EditTagsButton
                noteId={noteId}
                onEditModeChange={handleEditModeChange}
                disabled={isGenerating}
              />
              <RegenerateTagsButton
                noteId={noteId}
                onTagsRegenerated={handleTagsRegenerated}
                onError={handleGenerationError}
                disabled={isGenerating}
              />
            </>
          )}
          {!isEditing && (
            <GenerateTagsButton
              noteId={noteId}
              onTagsGenerated={handleTagsGenerated}
              onError={handleGenerationError}
              disabled={isGenerating}
            />
          )}
        </div>
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {isGenerating && (
        <div className="flex items-center gap-2 text-sm text-blue-600">
          <div className="h-4 w-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
          AI가 태그를 생성하고 있습니다...
        </div>
      )}

      {tags.length > 0 ? (
        <div className="space-y-2">
          {isEditing ? (
            <TagsEditForm
              noteId={noteId}
              initialTags={tags}
              onTagsEdited={handleTagsEdited}
              onCancel={() => handleEditModeChange(false)}
              onError={handleGenerationError}
            />
          ) : (
            <div className="flex flex-wrap gap-2">
              {tags.map((tag, index) => (
                <div
                  key={`${tag}-${index}`}
                  className="inline-flex items-center gap-1 px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm hover:bg-blue-200 transition-colors"
                >
                  <span>{tag}</span>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-4 w-4 p-0 hover:bg-blue-300"
                    onClick={() => handleDeleteTag(tag)}
                  >
                    <X className="h-3 w-3" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        !isGenerating && !isEditing && (
          <div className="text-sm text-gray-500 py-4">
            아직 생성된 태그가 없습니다. &quot;AI 태그 생성&quot; 버튼을 클릭하여 태그를 생성해보세요.
          </div>
        )
      )}
    </div>
  )
}
