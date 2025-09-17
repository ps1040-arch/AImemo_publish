// app/not-found.tsx
// 404 에러 페이지
// 존재하지 않는 노트나 페이지에 접근했을 때 표시
// 관련 파일: app/notes/[id]/page.tsx

import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { FileX, ArrowLeft, Home } from 'lucide-react'

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="max-w-md w-full mx-auto px-4">
        <Card>
          <CardHeader className="text-center">
            <div className="mx-auto w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mb-4">
              <FileX className="w-8 h-8 text-red-500" />
            </div>
            <CardTitle className="text-2xl font-bold text-gray-900">
              페이지를 찾을 수 없습니다
            </CardTitle>
          </CardHeader>
          <CardContent className="text-center space-y-4">
            <p className="text-gray-600">
              요청하신 노트가 존재하지 않거나 삭제되었습니다.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Button asChild variant="outline">
                <Link href="/" className="flex items-center space-x-2">
                  <ArrowLeft className="w-4 h-4" />
                  <span>목록으로</span>
                </Link>
              </Button>
              <Button asChild>
                <Link href="/" className="flex items-center space-x-2">
                  <Home className="w-4 h-4" />
                  <span>홈으로</span>
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
