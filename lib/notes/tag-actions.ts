// lib/notes/tag-actions.ts
// AI 태그 생성 서버 액션 및 관련 함수들
// Gemini API를 사용하여 노트 태그를 생성하고 데이터베이스에 저장
// 관련 파일: lib/ai/gemini-client.ts, lib/db/schema/note-tags.ts, lib/notes/queries.ts

'use server'

import { getGeminiClient } from '@/lib/ai/gemini-client'
import { db } from '@/lib/db/connection'
import { noteTags } from '@/lib/db/schema/note-tags'
import { notes } from '@/lib/db/schema/notes'
import { eq, and, desc } from 'drizzle-orm'
import { createClient } from '@/lib/supabase/server'
import { 
  validateNoteForTags, 
  createTagPrompt, 
  parseTagResponse,
  validateTags,
  type NoteData 
} from './tag-utils'
import { AIError, AIErrorType, createAIError, getErrorUserMessage } from '@/lib/ai/errors'
import { withTimeout, logError, validateContentLength } from '@/lib/ai/utils'

export interface TagResult {
  success: boolean
  tags?: string[]
  error?: string
  usage?: {
    inputTokens: number
    outputTokens: number
    totalTokens: number
  }
}

/**
 * 노트의 기존 태그를 조회합니다.
 */
export async function getNoteTags(noteId: string): Promise<TagResult> {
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

    // 태그 조회
    const tags = await db
      .select({ tag: noteTags.tag })
      .from(noteTags)
      .where(eq(noteTags.noteId, noteId))
      .orderBy(desc(noteTags.createdAt))

    return {
      success: true,
      tags: tags.map(t => t.tag)
    }

  } catch (error) {
    console.error('Get note tags error:', error)
    return {
      success: false,
      error: '태그를 조회하는 중 오류가 발생했습니다.'
    }
  }
}

/**
 * 노트에 대한 AI 태그를 생성합니다.
 */
export async function generateTags(noteId: string): Promise<TagResult> {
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

    const noteData = note[0] as NoteData

    // 노트 내용 검증
    const validation = validateNoteForTags(noteData)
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
    const prompt = createTagPrompt(noteData.title, content)
    
    // AI 태그 생성 (타임아웃 적용)
    const response = await withTimeout(
      geminiClient.generateText(prompt, {
        maxTokens: 500, // 응답용 토큰 제한
        temperature: 0.3 // 일관성을 위해 낮은 온도 사용
      }),
      10000 // 10초 타임아웃
    )

    if (!response.text) {
      return {
        success: false,
        error: 'AI가 태그를 생성하지 못했습니다.'
      }
    }

    // 응답 파싱
    let tags: string[]
    try {
      tags = parseTagResponse(response.text)
    } catch (error) {
      return {
        success: false,
        error: 'AI 응답을 파싱할 수 없습니다.'
      }
    }
    
    // 태그 유효성 검증
    const tagValidation = validateTags(tags)
    if (!tagValidation.isValid) {
      return {
        success: false,
        error: tagValidation.error
      }
    }

    // 기존 태그 삭제
    await db
      .delete(noteTags)
      .where(eq(noteTags.noteId, noteId))

    // 새 태그 저장
    if (tags.length > 0) {
      await db
        .insert(noteTags)
        .values(tags.map(tag => ({
          noteId,
          tag
        })))
    }

    return {
      success: true,
      tags,
      usage: response.usage
    }

  } catch (error) {
    console.error('Generate tags error:', error)
    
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
 * 특정 태그를 삭제합니다.
 */
export async function deleteNoteTag(noteId: string, tag: string): Promise<TagResult> {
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

    // 태그 삭제
    await db
      .delete(noteTags)
      .where(and(eq(noteTags.noteId, noteId), eq(noteTags.tag, tag)))

    return {
      success: true
    }

  } catch (error) {
    console.error('Delete note tag error:', error)
    return {
      success: false,
      error: '태그를 삭제하는 중 오류가 발생했습니다.'
    }
  }
}

/**
 * 노트의 모든 태그를 삭제합니다.
 */
export async function deleteAllNoteTags(noteId: string): Promise<TagResult> {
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

    // 모든 태그 삭제
    await db
      .delete(noteTags)
      .where(eq(noteTags.noteId, noteId))

    return {
      success: true
    }

  } catch (error) {
    console.error('Delete all note tags error:', error)
    return {
      success: false,
      error: '태그를 삭제하는 중 오류가 발생했습니다.'
    }
  }
}

/**
 * 노트의 태그를 수동으로 편집합니다.
 */
export async function editTags(noteId: string, newTags: string[]): Promise<TagResult> {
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

    // 태그 유효성 검사
    if (newTags.length > 6) {
      return {
        success: false,
        error: '태그는 최대 6개까지만 가능합니다.'
      }
    }

    for (const tag of newTags) {
      if (tag.length < 1) {
        return {
          success: false,
          error: '태그는 1자 이상이어야 합니다.'
        }
      }
      if (tag.length > 20) {
        return {
          success: false,
          error: '각 태그는 20자 이하여야 합니다.'
        }
      }
      if (!/^[가-힣a-zA-Z0-9\s_-]+$/.test(tag)) {
        return {
          success: false,
          error: '태그는 한글, 영문, 숫자, 공백, 하이픈, 언더스코어만 사용할 수 있습니다.'
        }
      }
    }

    // 기존 태그 삭제
    await db
      .delete(noteTags)
      .where(eq(noteTags.noteId, noteId))

    // 새 태그 저장
    if (newTags.length > 0) {
      await db
        .insert(noteTags)
        .values(newTags.map(tag => ({
          noteId,
          tag: tag.trim()
        })))
    }

    return {
      success: true,
      tags: newTags
    }

  } catch (error) {
    console.error('Edit tags error:', error)
    return {
      success: false,
      error: '태그 편집 중 오류가 발생했습니다.'
    }
  }
}

/**
 * 노트의 기존 태그를 재생성합니다.
 */
export async function regenerateTags(noteId: string): Promise<TagResult> {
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

    const noteData = note[0] as NoteData

    // 노트 내용 검증
    const validation = validateNoteForTags(noteData)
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

    // 기존 태그 삭제
    await db
      .delete(noteTags)
      .where(eq(noteTags.noteId, noteId))

    // Gemini API 클라이언트 초기화
    const geminiClient = getGeminiClient()
    
    // 프롬프트 생성
    const prompt = createTagPrompt(noteData.title, content)
    
    // AI 태그 생성 (타임아웃 적용)
    const response = await withTimeout(
      geminiClient.generateText(prompt, {
        maxTokens: 500, // 응답용 토큰 제한
        temperature: 0.3 // 일관성을 위해 낮은 온도 사용
      }),
      10000 // 10초 타임아웃
    )

    if (!response.text) {
      return {
        success: false,
        error: 'AI가 태그를 생성하지 못했습니다.'
      }
    }

    // 응답 파싱
    let tags: string[]
    try {
      tags = parseTagResponse(response.text)
    } catch (error) {
      return {
        success: false,
        error: 'AI 응답을 파싱할 수 없습니다.'
      }
    }
    
    // 태그 유효성 검증
    const tagValidation = validateTags(tags)
    if (!tagValidation.isValid) {
      return {
        success: false,
        error: tagValidation.error
      }
    }

    // 새 태그 저장
    if (tags.length > 0) {
      await db
        .insert(noteTags)
        .values(tags.map(tag => ({
          noteId,
          tag
        })))
    }

    return {
      success: true,
      tags,
      usage: response.usage
    }

  } catch (error) {
    console.error('Regenerate tags error:', error)
    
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