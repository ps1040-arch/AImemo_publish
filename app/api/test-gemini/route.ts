// app/api/test-gemini/route.ts
// Gemini API 연결 테스트 및 헬스체크 엔드포인트
// 개발 중 API 연결 상태를 확인하고 디버깅을 위한 테스트 엔드포인트
// 관련 파일: lib/ai/gemini-client.ts, lib/ai/config.ts

import { NextRequest, NextResponse } from 'next/server'
import { getGeminiClient } from '@/lib/ai/gemini-client'

export async function GET() {
  try {
    const client = getGeminiClient()
    
    // 헬스체크 실행
    const healthStatus = await client.getHealthStatus()
    const connectionTest = await client.testConnection()
    
    return NextResponse.json({
      success: true,
      health: healthStatus,
      connection: connectionTest,
      timestamp: new Date().toISOString()
    })
    
  } catch (error) {
    console.error('Gemini API test failed:', error)
    
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
      timestamp: new Date().toISOString()
    }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const { prompt } = await request.json()
    
    if (!prompt || typeof prompt !== 'string') {
      return NextResponse.json({
        success: false,
        error: 'Prompt is required and must be a string'
      }, { status: 400 })
    }
    
    const client = getGeminiClient()
    const response = await client.generateText(prompt)
    
    return NextResponse.json({
      success: true,
      response,
      timestamp: new Date().toISOString()
    })
    
  } catch (error) {
    console.error('Gemini API generation failed:', error)
    
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
      timestamp: new Date().toISOString()
    }, { status: 500 })
  }
}
