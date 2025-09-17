// components/notes/note-list-client.tsx
// 노트 목록의 클라이언트 사이드 기능 (페이지네이션)
// 서버 컴포넌트와 분리하여 클라이언트 상호작용 처리
// 관련 파일: components/notes/note-list.tsx, components/ui/pagination.tsx

'use client'

// useState는 현재 사용하지 않지만 향후 상태 관리가 필요할 수 있으므로 주석 처리
// import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Pagination, PaginationInfo } from '@/components/ui/pagination'

interface NoteListClientProps {
  currentPage: number
  totalPages: number
  totalItems: number
  itemsPerPage: number
}

export function NoteListClient({ 
  currentPage, 
  totalPages, 
  totalItems, 
  itemsPerPage 
}: NoteListClientProps) {
  const router = useRouter()

  // 페이지 변경 핸들러
  const handlePageChange = (page: number) => {
    if (page === currentPage) return
    
    // URL 쿼리 파라미터로 페이지 변경
    const url = new URL(window.location.href)
    url.searchParams.set('page', page.toString())
    router.push(url.pathname + url.search)
  }

  return (
    <>
      {/* 페이지네이션 정보 */}
      <PaginationInfo
        currentPage={currentPage}
        totalPages={totalPages}
        totalItems={totalItems}
        itemsPerPage={itemsPerPage}
        className="mb-4"
      />

      {/* 페이지네이션 컨트롤 */}
      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={handlePageChange}
      />
    </>
  )
}
