// components/notes/note-detail-skeleton.tsx
// 노트 상세 조회 로딩 중 스켈레톤 UI
// 로딩 상태를 시각적으로 표현
// 관련 파일: app/notes/[id]/page.tsx, components/ui/skeleton.tsx

import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { Button } from '@/components/ui/button'
import { ArrowLeft, Edit3, Trash2 } from 'lucide-react'

export function NoteDetailSkeleton() {
  return (
    <div className="space-y-6">
      {/* 헤더 - 뒤로가기 버튼 */}
      <div className="flex items-center justify-between">
        <Button
          variant="outline"
          disabled
          className="flex items-center space-x-2"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>목록으로</span>
        </Button>
      </div>

      {/* 노트 상세 정보 스켈레톤 */}
      <Card>
        <CardHeader className="pb-4">
          {/* 제목 스켈레톤 */}
          <Skeleton className="h-8 w-3/4 mb-4" />
          
          {/* 메타데이터 스켈레톤 */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pt-4 border-t">
            <div className="flex flex-col sm:flex-row gap-4">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-4 w-32" />
            </div>
          </div>
        </CardHeader>
        
        <CardContent className="pt-0">
          {/* 본문 스켈레톤 */}
          <div className="space-y-3">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-2/3" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-4/5" />
          </div>
        </CardContent>
      </Card>

      {/* 액션 버튼들 스켈레톤 */}
      <div className="flex flex-col sm:flex-row gap-3 justify-end">
        <Button
          variant="outline"
          disabled
          className="flex items-center space-x-2"
        >
          <Edit3 className="w-4 h-4" />
          <span>수정</span>
        </Button>
        
        <Button
          variant="destructive"
          disabled
          className="flex items-center space-x-2"
        >
          <Trash2 className="w-4 h-4" />
          <span>삭제</span>
        </Button>
      </div>
    </div>
  )
}
