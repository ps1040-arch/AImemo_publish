// lib/notes/actions.ts
// 노트 관련 Server Actions
// 노트 생성, 수정, 삭제 등의 서버 사이드 로직
// 관련 파일: lib/db/connection.ts, lib/db/schema/notes.ts, components/notes/note-form.tsx

'use server'

import { db } from '@/lib/db/connection'
import { notes } from '@/lib/db/schema/notes'
import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { eq, and, isNotNull } from 'drizzle-orm'
import { getNotesByUser, getNoteById as getNoteByIdQuery, type PaginationParams, type PaginatedNotes } from './queries'
import { generateSummary } from './summary-actions'

// 타입은 별도 파일에서 export

export interface CreateNoteData {
  title: string
  content: string
  autoGenerateSummary?: boolean
}

export interface UpdateNoteData {
  title: string
  content: string
  autoGenerateSummary?: boolean
}

export interface ActionResult {
  success: boolean
  error?: string
  data?: unknown
}

export async function createNote(data: CreateNoteData): Promise<ActionResult> {
  try {
    // 사용자 인증 확인
    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    
    if (authError || !user) {
      return {
        success: false,
        error: '로그인이 필요합니다.'
      }
    }

    // 노트 생성
    let newNote
    try {
      [newNote] = await db
        .insert(notes)
        .values({
          userId: user.id,
          title: data.title || '제목 없음',
          content: data.content || ''
        })
        .returning()
    } catch (dbError) {
      console.error('노트 생성 오류:', dbError)
      return {
        success: false,
        error: '데이터베이스 연결에 문제가 있습니다. 잠시 후 다시 시도해주세요.'
      }
    }

    // 자동 요약 생성 (기본값: true)
    const shouldGenerateSummary = data.autoGenerateSummary !== false
    
    if (shouldGenerateSummary && data.content && data.content.trim().length > 0) {
      try {
        // 비동기로 요약 생성 (사용자 대기 없이)
        generateSummary(newNote.id).catch(error => {
          console.error('자동 요약 생성 실패:', error)
          // 요약 생성 실패는 노트 생성에 영향을 주지 않음
        })
      } catch (error) {
        console.error('자동 요약 생성 중 오류:', error)
        // 요약 생성 실패는 노트 생성에 영향을 주지 않음
      }
    }

    // 캐시 무효화
    revalidatePath('/')

    return {
      success: true,
      data: newNote
    }
  } catch (error) {
    console.error('노트 생성 오류:', error)
    return {
      success: false,
      error: '노트 저장에 실패했습니다.'
    }
  }
}

export async function getNotes(params: PaginationParams = { page: 1, limit: 10 }): Promise<ActionResult & { data?: PaginatedNotes }> {
  try {
    // 사용자 인증 확인
    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    
    if (authError || !user) {
      return {
        success: false,
        error: '로그인이 필요합니다.'
      }
    }

    // 노트 목록 조회
    const result = await getNotesByUser(user.id, params)

    return {
      success: true,
      data: result
    }
  } catch (error) {
    console.error('노트 목록 조회 오류:', error)
    return {
      success: false,
      error: '노트 목록을 불러오는데 실패했습니다.'
    }
  }
}

export async function getNoteById(noteId: string): Promise<ActionResult & { data?: {
  id: string
  title: string
  content: string | null
  createdAt: Date | null
  updatedAt: Date | null
} }> {
  try {
    // 사용자 인증 확인
    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    
    if (authError || !user) {
      return {
        success: false,
        error: '로그인이 필요합니다.'
      }
    }

    // 노트 ID 유효성 검증
    if (!noteId || typeof noteId !== 'string') {
      return {
        success: false,
        error: '유효하지 않은 노트 ID입니다.'
      }
    }

    // 노트 상세 조회
    const note = await getNoteByIdQuery(noteId, user.id)

    if (!note) {
      return {
        success: false,
        error: '노트를 찾을 수 없습니다.'
      }
    }

    return {
      success: true,
      data: note
    }
  } catch (error) {
    console.error('노트 상세 조회 오류:', error)
    return {
      success: false,
      error: '노트를 불러오는데 실패했습니다.'
    }
  }
}

export async function updateNote(noteId: string, data: UpdateNoteData): Promise<ActionResult & { data?: {
  id: string
  title: string
  content: string | null
  createdAt: Date | null
  updatedAt: Date | null
} }> {
  try {
    // 사용자 인증 확인
    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    
    if (authError || !user) {
      return {
        success: false,
        error: '로그인이 필요합니다.'
      }
    }

    // 노트 ID 유효성 검증
    if (!noteId || typeof noteId !== 'string') {
      return {
        success: false,
        error: '유효하지 않은 노트 ID입니다.'
      }
    }

    // 입력 데이터 유효성 검증
    if (!data.title || typeof data.title !== 'string') {
      return {
        success: false,
        error: '제목은 필수입니다.'
      }
    }

    if (typeof data.content !== 'string') {
      return {
        success: false,
        error: '내용은 필수입니다.'
      }
    }

    // 노트 존재 여부 및 권한 확인
    const existingNote = await getNoteByIdQuery(noteId, user.id)
    if (!existingNote) {
      return {
        success: false,
        error: '노트를 찾을 수 없습니다.'
      }
    }

    // 노트 수정
    const [updatedNote] = await db
      .update(notes)
      .set({
        title: data.title,
        content: data.content,
        updatedAt: new Date()
      })
      .where(eq(notes.id, noteId))
      .returning()

    // 자동 요약 생성 (기본값: false - 수정 시에는 사용자가 명시적으로 요청할 때만)
    const shouldGenerateSummary = data.autoGenerateSummary === true
    
    if (shouldGenerateSummary && data.content && data.content.trim().length > 0) {
      try {
        // 기존 요약 삭제 후 새로 생성
        const { deleteNoteSummary } = await import('./summary-actions')
        await deleteNoteSummary(noteId)
        
        // 비동기로 요약 생성 (사용자 대기 없이)
        generateSummary(noteId).catch(error => {
          console.error('자동 요약 생성 실패:', error)
          // 요약 생성 실패는 노트 수정에 영향을 주지 않음
        })
      } catch (error) {
        console.error('자동 요약 생성 중 오류:', error)
        // 요약 생성 실패는 노트 수정에 영향을 주지 않음
      }
    }

    // 캐시 무효화
    revalidatePath('/')
    revalidatePath(`/notes/${noteId}`)

    return {
      success: true,
      data: updatedNote
    }
  } catch (error) {
    console.error('노트 수정 오류:', error)
    return {
      success: false,
      error: '노트 수정에 실패했습니다.'
    }
  }
}

export async function deleteNote(noteId: string): Promise<ActionResult> {
  try {
    // 사용자 인증 확인
    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    
    if (authError || !user) {
      return {
        success: false,
        error: '로그인이 필요합니다.'
      }
    }

    // 노트 ID 유효성 검증
    if (!noteId || typeof noteId !== 'string') {
      return {
        success: false,
        error: '유효하지 않은 노트 ID입니다.'
      }
    }

    // 노트 존재 여부 및 권한 확인
    const existingNote = await getNoteByIdQuery(noteId, user.id)
    if (!existingNote) {
      return {
        success: false,
        error: '노트를 찾을 수 없습니다.'
      }
    }

    // 소프트 삭제 (deleted_at 필드 설정)
    await db
      .update(notes)
      .set({
        deletedAt: new Date()
      })
      .where(eq(notes.id, noteId))

    // 캐시 무효화
    revalidatePath('/')
    revalidatePath(`/notes/${noteId}`)
    revalidatePath('/trash')

    return {
      success: true
    }
  } catch (error) {
    console.error('노트 삭제 오류:', error)
    return {
      success: false,
      error: '노트 삭제에 실패했습니다.'
    }
  }
}

export async function restoreNote(noteId: string): Promise<ActionResult> {
  try {
    // 사용자 인증 확인
    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    
    if (authError || !user) {
      return {
        success: false,
        error: '로그인이 필요합니다.'
      }
    }

    // 노트 ID 유효성 검증
    if (!noteId || typeof noteId !== 'string') {
      return {
        success: false,
        error: '유효하지 않은 노트 ID입니다.'
      }
    }

    // 삭제된 노트 존재 여부 및 권한 확인
    const deletedNote = await db
      .select()
      .from(notes)
      .where(and(eq(notes.id, noteId), eq(notes.userId, user.id), isNotNull(notes.deletedAt)))
      .limit(1)

    if (!deletedNote.length || !deletedNote[0].deletedAt) {
      return {
        success: false,
        error: '복구할 수 있는 노트를 찾을 수 없습니다.'
      }
    }

    // 노트 복구 (deleted_at 필드 초기화)
    await db
      .update(notes)
      .set({
        deletedAt: null
      })
      .where(eq(notes.id, noteId))

    // 캐시 무효화
    revalidatePath('/')
    revalidatePath('/trash')

    return {
      success: true
    }
  } catch (error) {
    console.error('노트 복구 오류:', error)
    return {
      success: false,
      error: '노트 복구에 실패했습니다.'
    }
  }
}

export async function permanentDeleteNote(noteId: string): Promise<ActionResult> {
  try {
    // 사용자 인증 확인
    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    
    if (authError || !user) {
      return {
        success: false,
        error: '로그인이 필요합니다.'
      }
    }

    // 노트 ID 유효성 검증
    if (!noteId || typeof noteId !== 'string') {
      return {
        success: false,
        error: '유효하지 않은 노트 ID입니다.'
      }
    }

    // 삭제된 노트 존재 여부 및 권한 확인
    const deletedNote = await db
      .select()
      .from(notes)
      .where(and(eq(notes.id, noteId), eq(notes.userId, user.id), isNotNull(notes.deletedAt)))
      .limit(1)

    if (!deletedNote.length || !deletedNote[0].deletedAt) {
      return {
        success: false,
        error: '영구 삭제할 수 있는 노트를 찾을 수 없습니다.'
      }
    }

    // 영구 삭제
    await db
      .delete(notes)
      .where(eq(notes.id, noteId))

    // 캐시 무효화
    revalidatePath('/trash')

    return {
      success: true
    }
  } catch (error) {
    console.error('노트 영구 삭제 오류:', error)
    return {
      success: false,
      error: '노트 영구 삭제에 실패했습니다.'
    }
  }
}

export async function getDeletedNotes(): Promise<ActionResult & { data?: Array<{
  id: string
  title: string
  content: string | null
  createdAt: Date | null
  updatedAt: Date | null
  deletedAt: Date | null
}> }> {
  try {
    // 사용자 인증 확인
    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    
    if (authError || !user) {
      return {
        success: false,
        error: '로그인이 필요합니다.'
      }
    }

    // 삭제된 노트 목록 조회
    const deletedNotes = await db
      .select()
      .from(notes)
      .where(and(eq(notes.userId, user.id), isNotNull(notes.deletedAt)))
      .orderBy(notes.deletedAt)

    return {
      success: true,
      data: deletedNotes
    }
  } catch (error) {
    console.error('삭제된 노트 목록 조회 오류:', error)
    return {
      success: false,
      error: '삭제된 노트 목록을 불러오는데 실패했습니다.'
    }
  }
}