// scripts/test-db-connection.js
// 데이터베이스 연결 테스트 및 테이블 생성

import { drizzle } from 'drizzle-orm/postgres-js'
import postgres from 'postgres'
import { sql } from 'drizzle-orm'
import dotenv from 'dotenv'

// 환경 변수 로드
dotenv.config({ path: '.env.local' })

async function testConnection() {
  const connectionString = process.env.DATABASE_URL
  
  if (!connectionString) {
    console.error('DATABASE_URL이 설정되지 않았습니다.')
    return
  }

  console.log('데이터베이스에 연결 중...')
  
  const client = postgres(connectionString)
  const db = drizzle(client)

  try {
    // 기존 테이블 확인
    const tables = await db.execute(sql`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public'
    `)
    
    console.log('기존 테이블들:', tables.map(t => t.table_name))

    // note_tags 테이블이 있는지 확인
    const noteTagsExists = tables.some(t => t.table_name === 'note_tags')
    
    if (noteTagsExists) {
      console.log('✅ note_tags 테이블이 이미 존재합니다.')
    } else {
      console.log('note_tags 테이블을 생성합니다...')
      
      // note_tags 테이블 생성
      await db.execute(sql`
        CREATE TABLE "note_tags" (
          "note_id" uuid NOT NULL,
          "tag" text NOT NULL,
          "created_at" timestamp with time zone DEFAULT now() NOT NULL,
          CONSTRAINT "note_tags_note_id_tag_pk" PRIMARY KEY("note_id","tag")
        )
      `)
      
      console.log('✅ note_tags 테이블이 생성되었습니다.')
      
      // 외래키 제약조건 추가
      try {
        await db.execute(sql`
          ALTER TABLE "note_tags" 
          ADD CONSTRAINT "note_tags_note_id_notes_id_fk" 
          FOREIGN KEY ("note_id") REFERENCES "public"."notes"("id") 
          ON DELETE cascade ON UPDATE no action
        `)
        console.log('✅ 외래키 제약조건이 추가되었습니다.')
      } catch (error) {
        if (error.code === '42710') {
          console.log('외래키 제약조건이 이미 존재합니다.')
        } else {
          throw error
        }
      }
    }

  } catch (error) {
    console.error('오류 발생:', error.message)
  } finally {
    await client.end()
    console.log('데이터베이스 연결이 종료되었습니다.')
  }
}

testConnection()
