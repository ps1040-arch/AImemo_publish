// lib/db/schema/summaries.ts
// AI 요약 데이터 모델 스키마 정의
// Drizzle ORM을 사용한 PostgreSQL summaries 테이블 스키마
// 관련 파일: lib/notes/summary-actions.ts, lib/ai/gemini-client.ts, drizzle.config.ts

import { pgTable, uuid, text, timestamp, json } from 'drizzle-orm/pg-core'
import { createInsertSchema, createSelectSchema } from 'drizzle-zod'
import { notes } from './notes'

export const summaries = pgTable('summaries', {
    id: uuid('id').defaultRandom().primaryKey(),
    noteId: uuid('note_id').notNull().references(() => notes.id, { onDelete: 'cascade' }),
    model: text('model').notNull().default('gemini-2.0-flash-001'),
    content: json('content').$type<string[]>().notNull(), // 불릿 포인트 배열
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow()
})

// Zod 스키마 자동 생성
export const insertSummarySchema = createInsertSchema(summaries)
export const selectSummarySchema = createSelectSchema(summaries)

export type Summary = typeof summaries.$inferSelect
export type NewSummary = typeof summaries.$inferInsert
