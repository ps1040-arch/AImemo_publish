// lib/ai/config.ts
// Gemini API 설정 관리 및 환경별 설정 분리
// 환경변수를 통한 안전한 설정 관리와 환경별 다른 설정을 제공하기 위해 존재
// 관련 파일: lib/ai/gemini-client.ts, lib/ai/types.ts, .env.local

import { GeminiConfig } from './types'

export function getGeminiConfig(): GeminiConfig {
  // 디버깅을 위한 환경변수 로깅
  if (process.env.NODE_ENV === 'development') {
    console.log('Environment variables check:')
    console.log('GEMINI_API_KEY exists:', !!process.env.GEMINI_API_KEY)
    console.log('GEMINI_API_KEY length:', process.env.GEMINI_API_KEY?.length || 0)
    console.log('All GEMINI env vars:', Object.keys(process.env).filter(key => key.startsWith('GEMINI')))
  }

  const config: GeminiConfig = {
    apiKey: process.env.GEMINI_API_KEY || '',
    model: process.env.GEMINI_MODEL || 'gemini-2.0-flash-001',
    maxTokens: parseInt(process.env.GEMINI_MAX_TOKENS || '32768'), // Gemini 2.0 Flash는 최대 32K 토큰 지원
    timeout: parseInt(process.env.GEMINI_TIMEOUT_MS || '10000'),
    debug: process.env.GEMINI_DEBUG === 'true',
    rateLimitPerMinute: parseInt(process.env.GEMINI_RATE_LIMIT || '60')
  }

  // 설정 값 유효성 검증 (API 키는 나중에 확인)
  if (config.maxTokens <= 0 || config.maxTokens > 32768) {
    throw new Error('GEMINI_MAX_TOKENS must be between 1 and 32768')
  }

  if (config.timeout <= 0 || config.timeout > 60000) {
    throw new Error('GEMINI_TIMEOUT_MS must be between 1 and 60000')
  }

  if (config.rateLimitPerMinute <= 0) {
    throw new Error('GEMINI_RATE_LIMIT must be greater than 0')
  }

  return config
}

export function validateEnvironment(): void {
  const requiredEnvVars = ['GEMINI_API_KEY']
  const missingVars = requiredEnvVars.filter(varName => !process.env[varName])
  
  if (missingVars.length > 0) {
    throw new Error(`Missing required environment variables: ${missingVars.join(', ')}`)
  }
}

export function getEnvironmentConfig() {
  return {
    nodeEnv: process.env.NODE_ENV || 'development',
    isDevelopment: process.env.NODE_ENV === 'development',
    isProduction: process.env.NODE_ENV === 'production',
    isTest: process.env.NODE_ENV === 'test'
  }
}
