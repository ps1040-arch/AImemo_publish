// components/notes/note-card.tsx
// 개별 노트를 표시하는 카드 컴포넌트
// 제목, 생성일, 수정일 표시 및 클릭 이벤트 처리
// 관련 파일: components/notes/note-list.tsx, lib/notes/queries.ts

'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { formatDistanceToNow } from 'date-fns'
import { ko } from 'date-fns/locale'
import { Calendar, Edit3 } from 'lucide-react'
import Link from 'next/link'

interface NoteCardProps {
  id: string
  title: string
  content: string | null
  createdAt: Date | null
  updatedAt: Date | null
  className?: string
}

export function NoteCard({ 
  id, 
  title, 
  content, 
  createdAt, 
  updatedAt, 
  className 
}: NoteCardProps) {
  // 노트 미리보기 텍스트 생성 (최대 100자)
  const preview = content ? 
    (content.length > 100 ? content.substring(0, 100) + '...' : content) : 
    '내용이 없습니다'

  // 날짜 포맷팅
  const createdDate = createdAt ? formatDistanceToNow(createdAt, { 
    addSuffix: true, 
    locale: ko 
  }) : '알 수 없음'
  
  const updatedDate = updatedAt ? formatDistanceToNow(updatedAt, { 
    addSuffix: true, 
    locale: ko 
  }) : '알 수 없음'

  const isRecentlyUpdated = createdAt && updatedAt && updatedAt.getTime() !== createdAt.getTime()

  return (
    <Link href={`/notes/${id}`} className="block">
      <Card className={`hover:shadow-md transition-shadow cursor-pointer group ${className}`}>
        <CardHeader className="pb-3">
          <CardTitle className="text-lg font-semibold text-gray-900 group-hover:text-blue-600 transition-colors line-clamp-2 break-words hyphens-auto overflow-wrap-anywhere word-break-word">
            {title}
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          {/* 노트 미리보기 */}
          <p className="text-gray-600 text-sm line-clamp-3 mb-4 break-words overflow-wrap-anywhere word-break-word">
            {preview}
          </p>
          
          {/* 날짜 정보 */}
          <div className="flex items-center justify-between text-xs text-gray-500">
            <div className="flex items-center space-x-4">
              <div className="flex items-center">
                <Calendar className="w-3 h-3 mr-1" />
                <span>생성: {createdDate}</span>
              </div>
              {isRecentlyUpdated && (
                <div className="flex items-center">
                  <Edit3 className="w-3 h-3 mr-1" />
                  <span>수정: {updatedDate}</span>
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  )
}
