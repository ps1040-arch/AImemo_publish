// lib/db/connection.ts
// Drizzle ORM 데이터베이스 연결 설정
// PostgreSQL 데이터베이스에 대한 연결 풀 관리
// 관련 파일: drizzle.config.ts, lib/db/schema/notes.ts

import { drizzle } from 'drizzle-orm/postgres-js'
import postgres from 'postgres'
import * as schema from './schema/notes'

const connectionString = process.env.DATABASE_URL!

// 연결 풀 생성 (안정적인 연결 설정)
const client = postgres(connectionString, {
  connect_timeout: 30,
  idle_timeout: 20,
  max_lifetime: 60 * 30,
  max: 5,
  prepare: false,
  ssl: 'require',
  connection: {
    application_name: 'ai-memo-app'
  }
})

// Drizzle 인스턴스 생성
export const db = drizzle(client, { schema })
