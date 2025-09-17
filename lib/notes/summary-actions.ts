// lib/notes/summary-actions.ts
// AI 요약 생성 서버 액션 및 관련 함수들
// Gemini API를 사용하여 노트 요약을 생성하고 데이터베이스에 저장
// 관련 파일: lib/ai/gemini-client.ts, lib/db/schema/summaries.ts, lib/notes/queries.ts

'use server'

import { getGeminiClient } from '@/lib/ai/gemini-client'
import { db } from '@/lib/db/connection'
import { summaries } from '@/lib/db/schema/summaries'
import { notes } from '@/lib/db/schema/notes'
import { eq, and, desc } from 'drizzle-orm'
import { createClient } from '@/lib/supabase/server'
import { 
  validateNoteForSummary, 
  createSummaryPrompt, 
  parseSummaryResponse
} from './summary-utils'
import { AIError, AIErrorType, createAIError, getErrorUserMessage } from '@/lib/ai/errors'
import { withTimeout, logError, validateContentLength } from '@/lib/ai/utils'

export interface SummaryResult {
  success: boolean
  summary?: string[]
  error?: string
  usage?: {
    inputTokens: number
    outputTokens: number
    totalTokens: number
  }
}

/**
 * 노트의 기존 요약을 조회합니다.
 */
export async function getNoteSummary(noteId: string): Promise<SummaryResult> {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    
    if (!user) {
      return {
        success: false,
        error: '인증이 필요합니다.'
      }
    }

    // 노트 소유권 확인
    const note = await db
      .select()
      .from(notes)
      .where(and(eq(notes.id, noteId), eq(notes.userId, user.id)))
      .limit(1)

    if (note.length === 0) {
      return {
        success: false,
        error: '노트를 찾을 수 없습니다.'
      }
    }

    // 최신 요약 조회
    const summary = await db
      .select()
      .from(summaries)
      .where(eq(summaries.noteId, noteId))
      .orderBy(desc(summaries.createdAt))
      .limit(1)

    if (summary.length === 0) {
      return {
        success: true,
        summary: []
      }
    }

    return {
      success: true,
      summary: summary[0].content as string[]
    }

  } catch (error) {
    console.error('Get note summary error:', error)
    return {
      success: false,
      error: '요약을 조회하는 중 오류가 발생했습니다.'
    }
  }
}

/**
 * 노트에 대한 AI 요약을 생성합니다.
 */
export async function generateSummary(noteId: string): Promise<SummaryResult> {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    
    if (!user) {
      return {
        success: false,
        error: '인증이 필요합니다.'
      }
    }

    // 노트 조회 및 소유권 확인
    const note = await db
      .select()
      .from(notes)
      .where(and(eq(notes.id, noteId), eq(notes.userId, user.id)))
      .limit(1)

    if (note.length === 0) {
      return {
        success: false,
        error: '노트를 찾을 수 없습니다.'
      }
    }

    const noteData = note[0]

    // 노트 내용 검증
    const validation = validateNoteForSummary(noteData)
    if (!validation.isValid) {
      return {
        success: false,
        error: validation.error
      }
    }

    // 내용 길이 검증
    const content = noteData.content || ''
    const lengthValidation = validateContentLength(content)
    if (!lengthValidation.isValid) {
      return {
        success: false,
        error: lengthValidation.error?.userMessage || '내용이 너무 깁니다.'
      }
    }

    // Gemini API 클라이언트 초기화
    const geminiClient = getGeminiClient()
    
    // 프롬프트 생성
    const prompt = createSummaryPrompt(noteData.title, content)
    
    // AI 요약 생성 (타임아웃 적용)
    const response = await withTimeout(
      geminiClient.generateText(prompt, {
        maxTokens: 1000, // 응답용 토큰 제한
        temperature: 0.3 // 일관성을 위해 낮은 온도 사용
      }),
      10000 // 10초 타임아웃
    )

    if (!response.text) {
      return {
        success: false,
        error: 'AI가 요약을 생성하지 못했습니다.'
      }
    }

    // 응답 파싱
    const bulletPoints = parseSummaryResponse(response.text)
    
    if (bulletPoints.length < 3) {
      return {
        success: false,
        error: '생성된 요약이 너무 짧습니다. 다시 시도해주세요.'
      }
    }

    // 데이터베이스에 저장
    await db
      .insert(summaries)
      .values({
        noteId,
        model: 'gemini-2.0-flash-001',
        content: bulletPoints
      })

    return {
      success: true,
      summary: bulletPoints,
      usage: response.usage
    }

  } catch (error) {
    console.error('Generate summary error:', error)
    
    // 사용자 정보 다시 가져오기
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    
    // AIError 처리
    if (error instanceof AIError) {
      logError(error, { noteId, userId: user?.id })
      return {
        success: false,
        error: getErrorUserMessage(error)
      }
    }

    // 기타 에러를 AIError로 변환
    const aiError = createAIError(error)
    logError(aiError, { noteId, userId: user?.id })
    
    return {
      success: false,
      error: getErrorUserMessage(aiError)
    }
  }
}

/**
 * 노트의 기존 요약을 삭제합니다.
 */
export async function deleteNoteSummary(noteId: string): Promise<SummaryResult> {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    
    if (!user) {
      return {
        success: false,
        error: '인증이 필요합니다.'
      }
    }

    // 노트 소유권 확인
    const note = await db
      .select()
      .from(notes)
      .where(and(eq(notes.id, noteId), eq(notes.userId, user.id)))
      .limit(1)

    if (note.length === 0) {
      return {
        success: false,
        error: '노트를 찾을 수 없습니다.'
      }
    }

    // 요약 삭제
    await db
      .delete(summaries)
      .where(eq(summaries.noteId, noteId))

    return {
      success: true
    }

  } catch (error) {
    console.error('Delete note summary error:', error)
    return {
      success: false,
      error: '요약을 삭제하는 중 오류가 발생했습니다.'
    }
  }
}

/**
 * 노트의 요약을 수동으로 편집합니다.
 */
export async function editSummary(noteId: string, newSummary: string[]): Promise<SummaryResult> {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    
    if (!user) {
      return {
        success: false,
        error: '인증이 필요합니다.'
      }
    }

    // 노트 조회 및 소유권 확인
    const note = await db
      .select()
      .from(notes)
      .where(and(eq(notes.id, noteId), eq(notes.userId, user.id)))
      .limit(1)

    if (note.length === 0) {
      return {
        success: false,
        error: '노트를 찾을 수 없습니다.'
      }
    }

    // 요약 유효성 검사
    if (newSummary.length < 3) {
      return {
        success: false,
        error: '요약은 최소 3개 이상의 항목이 필요합니다.'
      }
    }

    if (newSummary.length > 10) {
      return {
        success: false,
        error: '요약은 최대 10개 항목까지만 가능합니다.'
      }
    }

    // 각 요약 항목 길이 검사
    for (const point of newSummary) {
      if (point.length > 200) {
        return {
          success: false,
          error: '각 요약 항목은 200자 이하여야 합니다.'
        }
      }
    }

    // 기존 요약 삭제
    await db
      .delete(summaries)
      .where(eq(summaries.noteId, noteId))

    // 새 요약 저장
    await db
      .insert(summaries)
      .values({
        noteId,
        model: 'manual-edit',
        content: newSummary
      })

    return {
      success: true,
      summary: newSummary
    }

  } catch (error) {
    console.error('Edit summary error:', error)
    return {
      success: false,
      error: '요약 편집 중 오류가 발생했습니다.'
    }
  }
}

/**
 * 노트의 기존 요약을 재생성합니다.
 */
export async function regenerateSummary(noteId: string): Promise<SummaryResult> {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    
    if (!user) {
      return {
        success: false,
        error: '인증이 필요합니다.'
      }
    }

    // 노트 조회 및 소유권 확인
    const note = await db
      .select()
      .from(notes)
      .where(and(eq(notes.id, noteId), eq(notes.userId, user.id)))
      .limit(1)

    if (note.length === 0) {
      return {
        success: false,
        error: '노트를 찾을 수 없습니다.'
      }
    }

    const noteData = note[0]

    // 노트 내용 검증
    const validation = validateNoteForSummary(noteData)
    if (!validation.isValid) {
      return {
        success: false,
        error: validation.error
      }
    }

    // 내용 길이 검증
    const content = noteData.content || ''
    const lengthValidation = validateContentLength(content)
    if (!lengthValidation.isValid) {
      return {
        success: false,
        error: lengthValidation.error?.userMessage || '내용이 너무 깁니다.'
      }
    }

    // 기존 요약 삭제
    await db
      .delete(summaries)
      .where(eq(summaries.noteId, noteId))

    // Gemini API 클라이언트 초기화
    const geminiClient = getGeminiClient()
    
    // 프롬프트 생성
    const prompt = createSummaryPrompt(noteData.title, content)
    
    // AI 요약 생성 (타임아웃 적용)
    const response = await withTimeout(
      geminiClient.generateText(prompt, {
        maxTokens: 1000, // 응답용 토큰 제한
        temperature: 0.3 // 일관성을 위해 낮은 온도 사용
      }),
      10000 // 10초 타임아웃
    )

    if (!response.text) {
      return {
        success: false,
        error: 'AI가 요약을 생성하지 못했습니다.'
      }
    }

    // 응답 파싱
    const bulletPoints = parseSummaryResponse(response.text)
    
    if (bulletPoints.length < 3) {
      return {
        success: false,
        error: '생성된 요약이 너무 짧습니다. 다시 시도해주세요.'
      }
    }

    // 데이터베이스에 저장
    await db
      .insert(summaries)
      .values({
        noteId,
        model: 'gemini-2.0-flash-001',
        content: bulletPoints
      })

    return {
      success: true,
      summary: bulletPoints,
      usage: response.usage
    }

  } catch (error) {
    console.error('Regenerate summary error:', error)
    
    // 사용자 정보 다시 가져오기
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    
    // AIError 처리
    if (error instanceof AIError) {
      logError(error, { noteId, userId: user?.id })
      return {
        success: false,
        error: getErrorUserMessage(error)
      }
    }

    // 기타 에러를 AIError로 변환
    const aiError = createAIError(error)
    logError(aiError, { noteId, userId: user?.id })
    
    return {
      success: false,
      error: getErrorUserMessage(aiError)
    }
  }
}