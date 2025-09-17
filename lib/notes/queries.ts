// lib/notes/queries.ts
// 노트 조회 관련 데이터베이스 쿼리 함수들
// 페이지네이션, 정렬, 필터링 등의 쿼리 로직
// 관련 파일: lib/db/connection.ts, lib/db/schema/notes.ts, lib/notes/actions.ts

import { db } from '@/lib/db/connection'
import { notes } from '@/lib/db/schema/notes'
import { eq, desc, count, and, isNull } from 'drizzle-orm'

export interface PaginationParams {
  page: number
  limit: number
}

export interface PaginatedNotes {
  notes: Array<{
    id: string
    title: string
    content: string | null
    createdAt: Date | null
    updatedAt: Date | null
  }>
  pagination: {
    currentPage: number
    totalPages: number
    totalItems: number
    itemsPerPage: number
  }
}

export async function getNotesByUser(
  userId: string,
  params: PaginationParams = { page: 1, limit: 10 }
): Promise<PaginatedNotes> {
  const { page, limit } = params
  const offset = (page - 1) * limit

  // 노트 목록 조회 (페이지네이션 적용, 삭제된 노트 제외)
  const notesList = await db
    .select({
      id: notes.id,
      title: notes.title,
      content: notes.content,
      createdAt: notes.createdAt,
      updatedAt: notes.updatedAt
    })
    .from(notes)
    .where(and(eq(notes.userId, userId), isNull(notes.deletedAt)))
    .orderBy(desc(notes.createdAt))
    .limit(limit)
    .offset(offset)

  // 전체 노트 수 조회 (삭제된 노트 제외)
  const [totalResult] = await db
    .select({ count: count() })
    .from(notes)
    .where(and(eq(notes.userId, userId), isNull(notes.deletedAt)))

  const totalItems = totalResult.count
  const totalPages = Math.ceil(totalItems / limit)

  return {
    notes: notesList,
    pagination: {
      currentPage: page,
      totalPages,
      totalItems,
      itemsPerPage: limit
    }
  }
}

export async function getNoteById(noteId: string, userId: string) {
  const [note] = await db
    .select()
    .from(notes)
    .where(and(eq(notes.id, noteId), eq(notes.userId, userId), isNull(notes.deletedAt)))
    .limit(1)

  return note
}
