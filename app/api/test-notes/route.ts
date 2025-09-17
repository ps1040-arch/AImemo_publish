// app/api/test-notes/route.ts
// 테스트용 노트 생성/삭제 API 엔드포인트
// AI 연동 테스트를 위한 임시 노트 생성 및 관리
// 관련 파일: lib/notes/actions.ts, app/test-ai/page.tsx

import { NextRequest, NextResponse } from 'next/server'
import { createNote, deleteNote } from '@/lib/notes/actions'

export async function POST(request: NextRequest) {
  try {
    const { title, content } = await request.json()
    
    if (!title || !content) {
      return NextResponse.json({
        success: false,
        error: 'title and content are required'
      }, { status: 400 })
    }

    // 테스트 모드: 데이터베이스 연결 실패 시 가상 노트 생성
    const result = await createNote({
      title,
      content,
      autoGenerateSummary: false // 테스트용이므로 자동 요약 생성하지 않음
    })

    if (result.success) {
      return NextResponse.json({
        success: true,
        noteId: (result.data as { id: string })?.id,
        data: result.data
      })
    } else {
      // 데이터베이스 연결 실패 시 가상 노트 ID 반환
      if (result.error?.includes('데이터베이스 연결')) {
        const mockNoteId = `test-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
        return NextResponse.json({
          success: true,
          noteId: mockNoteId,
          data: {
            id: mockNoteId,
            title,
            content,
            isMock: true
          }
        })
      }
      
      return NextResponse.json({
        success: false,
        error: result.error
      }, { status: 400 })
    }
  } catch (error) {
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const noteId = searchParams.get('noteId')
    
    if (!noteId) {
      return NextResponse.json({
        success: false,
        error: 'noteId is required'
      }, { status: 400 })
    }

    const result = await deleteNote(noteId)

    if (result.success) {
      return NextResponse.json({
        success: true
      })
    } else {
      return NextResponse.json({
        success: false,
        error: result.error
      }, { status: 400 })
    }
  } catch (error) {
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
}
