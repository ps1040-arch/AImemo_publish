// app/api/test-summary/route.ts
// 요약 생성 기능 테스트 API 엔드포인트
// 개발 환경에서 요약 생성 기능을 테스트하기 위한 엔드포인트
// 관련 파일: lib/notes/summary-actions.ts, lib/ai/gemini-client.ts

import { NextRequest, NextResponse } from 'next/server'
import { generateSummary, getNoteSummary } from '@/lib/notes/summary-actions'
import { getGeminiClient } from '@/lib/ai/gemini-client'

export async function GET(request: NextRequest) {
  try {
    // Gemini API 헬스체크
    const geminiClient = getGeminiClient()
    const healthStatus = await geminiClient.getHealthStatus()
    
    return NextResponse.json({
      success: true,
      message: 'Summary API is working',
      geminiHealth: healthStatus
    })
  } catch (error) {
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const { noteId, action } = await request.json()
    
    if (!noteId) {
      return NextResponse.json({
        success: false,
        error: 'noteId is required'
      }, { status: 400 })
    }

    if (action === 'generate') {
      const result = await generateSummary(noteId)
      return NextResponse.json(result)
    } else if (action === 'get') {
      const result = await getNoteSummary(noteId)
      return NextResponse.json(result)
    } else {
      return NextResponse.json({
        success: false,
        error: 'Invalid action. Use "generate" or "get"'
      }, { status: 400 })
    }
  } catch (error) {
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
}
