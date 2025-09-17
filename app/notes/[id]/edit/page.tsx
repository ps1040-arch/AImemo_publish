// app/notes/[id]/edit/page.tsx
// 노트 수정 페이지
// 동적 라우트를 통해 특정 노트의 수정 폼을 표시
// 관련 파일: components/notes/note-edit-form.tsx, lib/notes/actions.ts

import { getNoteById } from '@/lib/notes/actions'
import { notFound, redirect } from 'next/navigation'
import { NoteEditForm } from '@/components/notes/note-edit-form'
import { Suspense } from 'react'

interface NoteEditPageProps {
  params: {
    id: string
  }
}

async function NoteEditContent({ id }: { id: string }) {
  // 노트 상세 조회
  const result = await getNoteById(id)

  // 노트가 없거나 권한이 없는 경우
  if (!result.success) {
    if (result.error === '노트를 찾을 수 없습니다.') {
      notFound()
    }
    // 권한 없음 또는 기타 에러의 경우 로그인 페이지로 리다이렉트
    redirect('/signin')
  }

  return <NoteEditForm note={result.data!} />
}

export default async function NoteEditPage({ params }: NoteEditPageProps) {
  const { id } = params

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <Suspense fallback={
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="h-10 w-24 bg-gray-200 rounded animate-pulse" />
            <div className="h-6 w-32 bg-gray-200 rounded animate-pulse" />
          </div>
          <div className="bg-white rounded-lg border p-6">
            <div className="space-y-4">
              <div className="h-6 w-16 bg-gray-200 rounded animate-pulse" />
              <div className="h-10 w-full bg-gray-200 rounded animate-pulse" />
              <div className="h-6 w-16 bg-gray-200 rounded animate-pulse" />
              <div className="h-96 w-full bg-gray-200 rounded animate-pulse" />
            </div>
          </div>
          <div className="flex justify-end gap-3">
            <div className="h-10 w-20 bg-gray-200 rounded animate-pulse" />
            <div className="h-10 w-20 bg-gray-200 rounded animate-pulse" />
          </div>
        </div>
      }>
        <NoteEditContent id={id} />
      </Suspense>
    </div>
  )
}
