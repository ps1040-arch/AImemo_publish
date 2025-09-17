// app/notes/[id]/page.tsx
// 노트 상세 조회 페이지
// 동적 라우트를 통해 특정 노트의 상세 정보를 표시
// 관련 파일: components/notes/note-detail.tsx, lib/notes/actions.ts

import { getNoteById } from '@/lib/notes/actions'
import { notFound, redirect } from 'next/navigation'
import { NoteDetail } from '@/components/notes/note-detail'
import { NoteDetailSkeleton } from '@/components/notes/note-detail-skeleton'
import { Suspense } from 'react'

interface NoteDetailPageProps {
  params: {
    id: string
  }
}

async function NoteDetailContent({ id }: { id: string }) {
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

  return <NoteDetail note={result.data!} />
}

export default async function NoteDetailPage({ params }: NoteDetailPageProps) {
  const { id } = params

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <Suspense fallback={<NoteDetailSkeleton />}>
        <NoteDetailContent id={id} />
      </Suspense>
    </div>
  )
}
