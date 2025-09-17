// components/notes/note-form.tsx
// 노트 작성 폼 컴포넌트
// 제목과 본문을 입력받아 노트를 생성하는 폼
// 관련 파일: app/notes/new/page.tsx, lib/notes/actions.ts, components/ui/*

'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { createNote } from '@/lib/notes/actions'
import { Sparkles } from 'lucide-react'

export function NoteForm() {
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [autoGenerateSummary, setAutoGenerateSummary] = useState(true)
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError('')

    try {
      const result = await createNote({
        title: title.trim() || '제목 없음',
        content: content.trim(),
        autoGenerateSummary
      })

      if (result.success) {
        router.push('/')
      } else {
        setError(result.error || '노트 저장에 실패했습니다.')
      }
    } catch {
      setError('예상치 못한 오류가 발생했습니다.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle>새 노트 작성</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="title">제목</Label>
            <Input
              id="title"
              type="text"
              placeholder="제목을 입력하세요"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              autoFocus
              disabled={isLoading}
              className="break-words overflow-wrap-anywhere word-break-word"
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="content">본문</Label>
            <Textarea
              id="content"
              placeholder="내용을 입력하세요"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="min-h-[200px] break-words overflow-wrap-anywhere word-break-word"
              disabled={isLoading}
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="autoGenerateSummary"
                checked={autoGenerateSummary}
                onChange={(e) => setAutoGenerateSummary(e.target.checked)}
                disabled={isLoading}
                className="rounded border-gray-300"
              />
              <Label htmlFor="autoGenerateSummary" className="flex items-center gap-2 text-sm">
                <Sparkles className="h-4 w-4 text-blue-500" />
                AI 요약 자동 생성
              </Label>
            </div>
            <p className="text-xs text-gray-500 ml-6">
              노트 저장 후 자동으로 AI가 요약을 생성합니다.
            </p>
          </div>

          {error && (
            <div className="text-sm text-red-600 bg-red-50 p-3 rounded-md">
              {error}
            </div>
          )}

          <div className="flex gap-3 justify-end">
            <Button
              type="button"
              variant="outline"
              onClick={() => router.back()}
              disabled={isLoading}
            >
              취소
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? '저장 중...' : '저장'}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
