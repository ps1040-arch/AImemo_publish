// app/api/cleanup/route.ts
// 만료된 노트 정리 API 엔드포인트
// 30일 경과된 삭제된 노트를 영구 삭제
// 관련 파일: lib/notes/cleanup.ts

import { NextRequest, NextResponse } from 'next/server'
import { cleanupExpiredNotes } from '@/lib/notes/cleanup'

export async function POST(request: NextRequest) {
  try {
    // API 키 검증 (실제 환경에서는 더 강력한 인증 사용)
    const authHeader = request.headers.get('authorization')
    const expectedToken = process.env.CLEANUP_API_TOKEN || 'cleanup-token'
    
    if (authHeader !== `Bearer ${expectedToken}`) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    // 만료된 노트 정리 실행
    const deletedCount = await cleanupExpiredNotes()

    return NextResponse.json({
      success: true,
      message: `정리 완료: ${deletedCount}개의 만료된 노트가 영구 삭제되었습니다.`,
      deletedCount
    })
  } catch (error) {
    console.error('정리 API 오류:', error)
    return NextResponse.json(
      { 
        success: false,
        error: '정리 작업 중 오류가 발생했습니다.' 
      },
      { status: 500 }
    )
  }
}
