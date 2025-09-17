// lib/notes/cleanup.ts
// 삭제된 노트 정리 유틸리티
// 30일 경과된 삭제된 노트를 자동으로 영구 삭제
// 관련 파일: lib/notes/actions.ts, lib/db/schema/notes.ts

import { db } from '@/lib/db/connection'
import { notes } from '@/lib/db/schema/notes'
import { and, isNotNull, lt, eq } from 'drizzle-orm'

/**
 * 30일 경과된 삭제된 노트들을 영구 삭제
 * @returns 삭제된 노트 수
 */
export async function cleanupExpiredNotes(): Promise<number> {
  try {
    // 30일 전 날짜 계산
    const thirtyDaysAgo = new Date()
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)

    // 30일 경과된 삭제된 노트들 조회
    const expiredNotes = await db
      .select({ id: notes.id })
      .from(notes)
      .where(and(isNotNull(notes.deletedAt), lt(notes.deletedAt, thirtyDaysAgo)))

    if (expiredNotes.length === 0) {
      return 0
    }

    // 영구 삭제 실행
    await db
      .delete(notes)
      .where(and(isNotNull(notes.deletedAt), lt(notes.deletedAt, thirtyDaysAgo)))

    console.log(`정리 완료: ${expiredNotes.length}개의 만료된 노트가 영구 삭제되었습니다.`)
    return expiredNotes.length
  } catch (error) {
    console.error('만료된 노트 정리 중 오류 발생:', error)
    throw error
  }
}

/**
 * 특정 사용자의 만료된 노트만 정리
 * @param userId 사용자 ID
 * @returns 삭제된 노트 수
 */
export async function cleanupExpiredNotesForUser(userId: string): Promise<number> {
  try {
    // 30일 전 날짜 계산
    const thirtyDaysAgo = new Date()
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)

    // 30일 경과된 삭제된 노트들 조회
    const expiredNotes = await db
      .select({ id: notes.id })
      .from(notes)
      .where(and(
        eq(notes.userId, userId),
        isNotNull(notes.deletedAt), 
        lt(notes.deletedAt, thirtyDaysAgo)
      ))

    if (expiredNotes.length === 0) {
      return 0
    }

    // 영구 삭제 실행
    await db
      .delete(notes)
      .where(and(
        eq(notes.userId, userId),
        isNotNull(notes.deletedAt), 
        lt(notes.deletedAt, thirtyDaysAgo)
      ))

    console.log(`사용자 ${userId}의 만료된 노트 ${expiredNotes.length}개가 영구 삭제되었습니다.`)
    return expiredNotes.length
  } catch (error) {
    console.error(`사용자 ${userId}의 만료된 노트 정리 중 오류 발생:`, error)
    throw error
  }
}
