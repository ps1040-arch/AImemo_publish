// scripts/create-note-tags-table.js
// note_tags 테이블을 직접 생성하는 스크립트

const { Client } = require('pg')
require('dotenv').config({ path: '.env.local' })

async function createNoteTagsTable() {
  const client = new Client({
    connectionString: process.env.DATABASE_URL
  })

  try {
    await client.connect()
    console.log('데이터베이스에 연결되었습니다.')

    // note_tags 테이블 생성
    const createTableQuery = `
      CREATE TABLE IF NOT EXISTS "note_tags" (
        "note_id" uuid NOT NULL,
        "tag" text NOT NULL,
        "created_at" timestamp with time zone DEFAULT now() NOT NULL,
        CONSTRAINT "note_tags_note_id_tag_pk" PRIMARY KEY("note_id","tag")
      );
    `

    await client.query(createTableQuery)
    console.log('note_tags 테이블이 생성되었습니다.')

    // 외래키 제약조건 추가
    const addForeignKeyQuery = `
      ALTER TABLE "note_tags" 
      ADD CONSTRAINT "note_tags_note_id_notes_id_fk" 
      FOREIGN KEY ("note_id") REFERENCES "public"."notes"("id") 
      ON DELETE cascade ON UPDATE no action;
    `

    try {
      await client.query(addForeignKeyQuery)
      console.log('외래키 제약조건이 추가되었습니다.')
    } catch (error) {
      if (error.code === '42710') {
        console.log('외래키 제약조건이 이미 존재합니다.')
      } else {
        throw error
      }
    }

    // 테이블 확인
    const checkTableQuery = `
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      AND table_name = 'note_tags';
    `

    const result = await client.query(checkTableQuery)
    if (result.rows.length > 0) {
      console.log('✅ note_tags 테이블이 성공적으로 생성되었습니다!')
    } else {
      console.log('❌ note_tags 테이블 생성에 실패했습니다.')
    }

  } catch (error) {
    console.error('오류 발생:', error.message)
  } finally {
    await client.end()
    console.log('데이터베이스 연결이 종료되었습니다.')
  }
}

createNoteTagsTable()
