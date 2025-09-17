// lib/db/schema/note-tags.ts
// note_tags 테이블 스키마 정의
// 노트와 태그의 다대다 관계를 위한 중간 테이블
// 관련 파일: lib/db/schema/notes.ts, drizzle/schema.ts

import { pgTable, text, timestamp, uuid, primaryKey } from 'drizzle-orm/pg-core'
import { notes } from './notes'

export const noteTags = pgTable('note_tags', {
  noteId: uuid('note_id')
    .notNull()
    .references(() => notes.id, { onDelete: 'cascade' }),
  tag: text('tag').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true })
    .notNull()
    .defaultNow()
}, (table) => ({
  pk: primaryKey({ columns: [table.noteId, table.tag] })
}))

export type NoteTag = typeof noteTags.$inferSelect
export type NewNoteTag = typeof noteTags.$inferInsert
