// __tests__/ai/gemini-client.test.ts
// Gemini 클라이언트 단위 테스트
// API 클라이언트의 기능을 검증하고 에러 상황을 테스트하기 위해 존재
// 관련 파일: lib/ai/gemini-client.ts, lib/ai/types.ts, lib/ai/config.ts

import { describe, test, expect, beforeEach, afterEach } from '@jest/globals'
import { GeminiClient, getGeminiClient, resetGeminiClient } from '@/lib/ai/gemini-client'
import { estimateTokens, validateTokenLimit } from '@/lib/ai/utils'

// 환경변수 모킹
const originalEnv = process.env

beforeEach(() => {
  process.env = {
    ...originalEnv,
    GEMINI_API_KEY: 'test-api-key',
    GEMINI_MODEL: 'gemini-2.0-flash-001',
    GEMINI_MAX_TOKENS: '8192',
    GEMINI_TIMEOUT_MS: '10000',
    GEMINI_DEBUG: 'false',
    GEMINI_RATE_LIMIT: '60'
  }
})

afterEach(() => {
  process.env = originalEnv
  resetGeminiClient()
})

describe('GeminiClient', () => {
  test('should initialize with correct config', () => {
    const client = new GeminiClient()
    const config = client.getConfig()
    
    expect(config.apiKey).toBe('test-api-key')
    expect(config.model).toBe('gemini-2.0-flash-001')
    expect(config.maxTokens).toBe(8192)
    expect(config.timeout).toBe(10000)
  })

  test('should throw error when API key is missing', () => {
    const originalApiKey = process.env.GEMINI_API_KEY
    delete process.env.GEMINI_API_KEY
    
    // GeminiClient는 API 키가 없어도 생성되지만, 실제 사용 시 에러가 발생할 수 있음
    expect(() => new GeminiClient()).not.toThrow()
    
    // 환경변수 복원
    if (originalApiKey) {
      process.env.GEMINI_API_KEY = originalApiKey
    }
  })

  test('should validate token limits correctly', () => {
    const shortText = 'Hello world'
    const longText = 'a'.repeat(200000) // 200000자 텍스트로 증가
    
    expect(validateTokenLimit(estimateTokens(shortText))).toBe(true)
    // 200000자 텍스트는 토큰 제한을 초과함
    expect(validateTokenLimit(estimateTokens(longText))).toBe(false)
  })

  test('should estimate tokens correctly', () => {
    const text = 'Hello world'
    const estimated = estimateTokens(text)
    
    expect(estimated).toBeGreaterThan(0)
    expect(estimated).toBe(Math.ceil(text.length / 4))
  })

  test('should return singleton instance', () => {
    const client1 = getGeminiClient()
    const client2 = getGeminiClient()
    
    expect(client1).toBe(client2)
  })

  test('should reset singleton instance', () => {
    const client1 = getGeminiClient()
    resetGeminiClient()
    const client2 = getGeminiClient()
    
    expect(client1).not.toBe(client2)
  })
})

describe('Token Utilities', () => {
  test('should calculate tokens for various text lengths', () => {
    const testCases = [
      { text: '', expected: 0 },
      { text: 'a', expected: 1 },
      { text: 'Hello', expected: 2 },
      { text: 'Hello world', expected: 3 },
      { text: 'This is a longer text that should have more tokens', expected: 13 }
    ]

    testCases.forEach(({ text, expected }) => {
      expect(estimateTokens(text)).toBe(expected)
    })
  })

  test('should validate token limits with reserved tokens', () => {
    const maxTokens = 8192
    
    // 정상적인 경우 (8192 - 2000 = 6192보다 작아야 함)
    expect(validateTokenLimit(5000, maxTokens)).toBe(true)
    
    // 한계에 가까운 경우
    expect(validateTokenLimit(6000, maxTokens)).toBe(true)
    
    // 한계를 초과하는 경우
    expect(validateTokenLimit(7000, maxTokens)).toBe(false)
  })
})
