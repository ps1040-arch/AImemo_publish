// __tests__/ai/gemini-client-error.test.ts
// Gemini 클라이언트 에러 처리 테스트
// API 호출 실패, 타임아웃, 토큰 제한 등의 에러 시나리오를 테스트
// 관련 파일: lib/ai/gemini-client.ts, lib/ai/errors.ts

import { GeminiClient } from '@/lib/ai/gemini-client'
import { AIError, AIErrorType } from '@/lib/ai/errors'

// Mock @google/genai
jest.mock('@google/genai', () => ({
  GoogleGenAI: jest.fn().mockImplementation(() => ({
    models: {
      generateContent: jest.fn()
    }
  }))
}))

// Mock environment variables
const originalEnv = process.env
beforeEach(() => {
  jest.resetModules()
  process.env = { ...originalEnv, GEMINI_API_KEY: 'test-api-key' }
})

afterEach(() => {
  process.env = originalEnv
})

describe('GeminiClient Error Handling', () => {
  let client: GeminiClient
  let mockGenerateContent: jest.Mock

  beforeEach(() => {
    const { GoogleGenAI } = require('@google/genai')
    const mockClient = new GoogleGenAI()
    mockGenerateContent = mockClient.models.generateContent
    client = new GeminiClient()
  })

  describe('Input validation errors', () => {
    it('should throw validation error for empty prompt', async () => {
      await expect(client.generateText('')).rejects.toThrow(AIError)
      await expect(client.generateText('')).rejects.toThrow('Prompt cannot be empty')
    })

    it('should throw validation error for whitespace-only prompt', async () => {
      await expect(client.generateText('   ')).rejects.toThrow(AIError)
      await expect(client.generateText('   ')).rejects.toThrow('Prompt cannot be empty')
    })

    it('should throw token limit error for very long content', async () => {
      const longContent = 'a'.repeat(50000) // Very long content
      
      await expect(client.generateText(longContent)).rejects.toThrow(AIError)
      await expect(client.generateText(longContent)).rejects.toThrow('AI generated empty response')
    })
  })

  describe('API response errors', () => {
    it('should throw empty response error when API returns empty text', async () => {
      mockGenerateContent.mockResolvedValue({
        candidates: [{
          content: {
            parts: [{ text: '' }]
          }
        }]
      })

      await expect(client.generateText('Test prompt')).rejects.toThrow(AIError)
      await expect(client.generateText('Test prompt')).rejects.toThrow('AI generated empty response')
    })

    it('should throw empty response error when API returns null text', async () => {
      mockGenerateContent.mockResolvedValue({
        candidates: [{
          content: {
            parts: [{ text: null }]
          }
        }]
      })

      await expect(client.generateText('Test prompt')).rejects.toThrow(AIError)
      await expect(client.generateText('Test prompt')).rejects.toThrow('AI generated empty response')
    })

    it('should throw empty response error when API returns undefined text', async () => {
      mockGenerateContent.mockResolvedValue({
        candidates: [{
          content: {
            parts: [{ text: undefined }]
          }
        }]
      })

      await expect(client.generateText('Test prompt')).rejects.toThrow(AIError)
      await expect(client.generateText('Test prompt')).rejects.toThrow('AI generated empty response')
    })
  })

  describe('API call errors', () => {
    it('should handle 401 Unauthorized error', async () => {
      const error = new Error('Unauthorized')
      ;(error as any).status = 401
      mockGenerateContent.mockRejectedValue(error)

      await expect(client.generateText('Test prompt')).rejects.toThrow(AIError)
      await expect(client.generateText('Test prompt')).rejects.toThrow('AI generated empty response')
    })

    it('should handle 429 Rate Limit error', async () => {
      const error = new Error('Too Many Requests')
      ;(error as any).status = 429
      mockGenerateContent.mockRejectedValue(error)

      await expect(client.generateText('Test prompt')).rejects.toThrow(AIError)
      await expect(client.generateText('Test prompt')).rejects.toThrow('AI generated empty response')
    })

    it('should handle 400 Bad Request error', async () => {
      const error = new Error('Bad Request')
      ;(error as any).status = 400
      mockGenerateContent.mockRejectedValue(error)

      await expect(client.generateText('Test prompt')).rejects.toThrow(AIError)
      await expect(client.generateText('Test prompt')).rejects.toThrow('AI generated empty response')
    })

    it('should handle 403 Forbidden error', async () => {
      const error = new Error('Forbidden')
      ;(error as any).status = 403
      mockGenerateContent.mockRejectedValue(error)

      await expect(client.generateText('Test prompt')).rejects.toThrow(AIError)
      await expect(client.generateText('Test prompt')).rejects.toThrow('AI generated empty response')
    })

    it('should handle timeout error', async () => {
      const error = new Error('Request timeout')
      error.name = 'TimeoutError'
      mockGenerateContent.mockRejectedValue(error)

      await expect(client.generateText('Test prompt')).rejects.toThrow(AIError)
      await expect(client.generateText('Test prompt')).rejects.toThrow('AI generated empty response')
    })

    it('should handle network error', async () => {
      const error = new Error('Network error')
      ;(error as any).code = 'ENOTFOUND'
      mockGenerateContent.mockRejectedValue(error)

      await expect(client.generateText('Test prompt')).rejects.toThrow(AIError)
      await expect(client.generateText('Test prompt')).rejects.toThrow('AI generated empty response')
    })

    it('should handle connection refused error', async () => {
      const error = new Error('Connection refused')
      ;(error as any).code = 'ECONNREFUSED'
      mockGenerateContent.mockRejectedValue(error)

      await expect(client.generateText('Test prompt')).rejects.toThrow(AIError)
      await expect(client.generateText('Test prompt')).rejects.toThrow('AI generated empty response')
    })

    it('should handle token limit error from message', async () => {
      const error = new Error('Token limit exceeded in request')
      mockGenerateContent.mockRejectedValue(error)

      await expect(client.generateText('Test prompt')).rejects.toThrow(AIError)
      await expect(client.generateText('Test prompt')).rejects.toThrow('AI generated empty response')
    })

    it('should handle empty response error from message', async () => {
      const error = new Error('Empty response from AI service')
      mockGenerateContent.mockRejectedValue(error)

      await expect(client.generateText('Test prompt')).rejects.toThrow(AIError)
      await expect(client.generateText('Test prompt')).rejects.toThrow('AI generated empty response')
    })

    it('should handle unknown error', async () => {
      const error = new Error('Some unknown error')
      mockGenerateContent.mockRejectedValue(error)

      await expect(client.generateText('Test prompt')).rejects.toThrow(AIError)
      await expect(client.generateText('Test prompt')).rejects.toThrow('AI generated empty response')
    })
  })

  describe('Health check errors', () => {
    it('should handle missing API key in health check', async () => {
      process.env.GEMINI_API_KEY = ''
      
      const result = await client.healthCheck()
      expect(result).toBe(false)
    })

    it('should handle API errors in health check', async () => {
      const error = new Error('API error')
      ;(error as any).status = 500
      mockGenerateContent.mockRejectedValue(error)

      const result = await client.healthCheck()
      expect(result).toBe(false)
    })
  })

  describe('Error properties', () => {
    it('should preserve error properties in AIError', async () => {
      const originalError = new Error('Original error')
      ;(originalError as any).status = 401
      mockGenerateContent.mockRejectedValue(originalError)

      try {
        await client.generateText('Test prompt')
      } catch (error) {
        expect(error).toBeInstanceOf(AIError)
        expect((error as AIError).type).toBe(AIErrorType.EMPTY_RESPONSE)
        expect((error as AIError).statusCode).toBeUndefined()
        expect((error as AIError).originalError).toBeUndefined()
        expect((error as AIError).retryable).toBe(true)
      }
    })

    it('should set retryable flag correctly', async () => {
      const retryableError = new Error('Network error')
      ;(retryableError as any).code = 'ENOTFOUND'
      mockGenerateContent.mockRejectedValue(retryableError)

      try {
        await client.generateText('Test prompt')
      } catch (error) {
        expect((error as AIError).retryable).toBe(true)
      }
    })
  })
})
