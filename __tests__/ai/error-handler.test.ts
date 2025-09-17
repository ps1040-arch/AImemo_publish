// __tests__/ai/error-handler.test.ts
// AI 에러 처리 시스템 테스트
// 에러 타입 정의, 에러 생성, 사용자 메시지 변환 등의 기능을 테스트
// 관련 파일: lib/ai/errors.ts, lib/ai/utils.ts

import { 
  AIError, 
  AIErrorType, 
  createAIError, 
  getErrorUserMessage, 
  getDefaultUserMessage,
  isRetryableError,
  isNonRetryableError
} from '@/lib/ai/errors'

describe('AI Error Handler', () => {
  describe('AIError class', () => {
    it('should create AIError with all properties', () => {
      const error = new AIError(
        AIErrorType.NETWORK_ERROR,
        'Network connection failed',
        new Error('ECONNREFUSED'),
        500,
        true,
        '네트워크 연결에 문제가 있습니다.'
      )

      expect(error.type).toBe(AIErrorType.NETWORK_ERROR)
      expect(error.message).toBe('Network connection failed')
      expect(error.originalError).toBeDefined()
      expect(error.statusCode).toBe(500)
      expect(error.retryable).toBe(true)
      expect(error.userMessage).toBe('네트워크 연결에 문제가 있습니다.')
      expect(error.name).toBe('AIError')
    })

    it('should create AIError with default values', () => {
      const error = new AIError(AIErrorType.UNKNOWN, 'Unknown error')

      expect(error.type).toBe(AIErrorType.UNKNOWN)
      expect(error.message).toBe('Unknown error')
      expect(error.retryable).toBe(true)
      expect(error.userMessage).toBeUndefined()
    })
  })

  describe('createAIError', () => {
    it('should create AIError from existing AIError', () => {
      const originalError = new AIError(AIErrorType.TIMEOUT, 'Request timeout')
      const error = createAIError(originalError)

      expect(error).toBe(originalError)
    })

    it('should create AIError from HTTP status codes', () => {
      const error401 = createAIError({ status: 401, message: 'Unauthorized' })
      expect(error401.type).toBe(AIErrorType.API_KEY_INVALID)
      expect(error401.statusCode).toBe(401)

      const error429 = createAIError({ status: 429, message: 'Too Many Requests' })
      expect(error429.type).toBe(AIErrorType.RATE_LIMIT_EXCEEDED)
      expect(error429.statusCode).toBe(429)

      const error400 = createAIError({ status: 400, message: 'Bad Request' })
      expect(error400.type).toBe(AIErrorType.INVALID_REQUEST)
      expect(error400.statusCode).toBe(400)

      const error403 = createAIError({ status: 403, message: 'Forbidden' })
      expect(error403.type).toBe(AIErrorType.QUOTA_EXCEEDED)
      expect(error403.statusCode).toBe(403)
    })

    it('should create AIError from timeout errors', () => {
      const timeoutError = createAIError({ 
        code: 'TIMEOUT', 
        message: 'Request timeout' 
      })
      expect(timeoutError.type).toBe(AIErrorType.TIMEOUT)
      expect(timeoutError.retryable).toBe(true)
    })

    it('should create AIError from network errors', () => {
      const networkError = createAIError({ 
        code: 'ENOTFOUND', 
        message: 'Network error' 
      })
      expect(networkError.type).toBe(AIErrorType.NETWORK_ERROR)
      expect(networkError.retryable).toBe(true)
    })

    it('should create AIError from token limit errors', () => {
      const tokenError = createAIError({ 
        message: 'token limit exceeded' 
      })
      expect(tokenError.type).toBe(AIErrorType.TOKEN_LIMIT_EXCEEDED)
      expect(tokenError.retryable).toBe(false)
    })

    it('should create AIError from empty response errors', () => {
      const emptyError = createAIError({ 
        message: 'empty response from AI' 
      })
      expect(emptyError.type).toBe(AIErrorType.EMPTY_RESPONSE)
      expect(emptyError.retryable).toBe(true)
    })

    it('should create AIError from unknown errors', () => {
      const unknownError = createAIError({ 
        message: 'Some random error' 
      })
      expect(unknownError.type).toBe(AIErrorType.UNKNOWN)
      expect(unknownError.retryable).toBe(true)
    })
  })

  describe('getErrorUserMessage', () => {
    it('should return custom user message if provided', () => {
      const error = new AIError(
        AIErrorType.NETWORK_ERROR,
        'Network error',
        undefined,
        undefined,
        true,
        '커스텀 네트워크 에러 메시지'
      )
      
      expect(getErrorUserMessage(error)).toBe('커스텀 네트워크 에러 메시지')
    })

    it('should return default user message for AIError', () => {
      const error = new AIError(AIErrorType.TIMEOUT, 'Request timeout')
      const message = getErrorUserMessage(error)
      
      expect(message).toBe('요청 시간이 초과되었습니다. 다시 시도해주세요.')
    })

    it('should return default message for unknown error', () => {
      const message = getErrorUserMessage(new Error('Unknown error'))
      
      expect(message).toBe('알 수 없는 오류가 발생했습니다. 잠시 후 다시 시도해주세요.')
    })
  })

  describe('getDefaultUserMessage', () => {
    it('should return correct messages for all error types', () => {
      expect(getDefaultUserMessage(AIErrorType.API_KEY_INVALID))
        .toBe('API 키에 문제가 있습니다. 관리자에게 문의해주세요.')
      
      expect(getDefaultUserMessage(AIErrorType.QUOTA_EXCEEDED))
        .toBe('API 사용량이 초과되었습니다. 잠시 후 다시 시도해주세요.')
      
      expect(getDefaultUserMessage(AIErrorType.TOKEN_LIMIT_EXCEEDED))
        .toBe('내용이 너무 깁니다. 노트를 더 짧게 작성해주세요.')
      
      expect(getDefaultUserMessage(AIErrorType.NETWORK_ERROR))
        .toBe('네트워크 연결에 문제가 있습니다. 인터넷 연결을 확인해주세요.')
      
      expect(getDefaultUserMessage(AIErrorType.EMPTY_RESPONSE))
        .toBe('AI가 응답을 생성하지 못했습니다. 다시 시도해주세요.')
    })

    it('should return unknown message for invalid error type', () => {
      const message = getDefaultUserMessage('INVALID_TYPE' as AIErrorType)
      expect(message).toBe('알 수 없는 오류가 발생했습니다. 잠시 후 다시 시도해주세요.')
    })
  })

  describe('isRetryableError', () => {
    it('should return true for retryable errors', () => {
      const retryableError = new AIError(AIErrorType.NETWORK_ERROR, 'Network error')
      expect(isRetryableError(retryableError)).toBe(true)

      const timeoutError = new AIError(AIErrorType.TIMEOUT, 'Timeout')
      expect(isRetryableError(timeoutError)).toBe(true)
    })

    it('should return false for non-retryable errors', () => {
      const nonRetryableError = new AIError(AIErrorType.API_KEY_INVALID, 'Invalid API key')
      expect(isRetryableError(nonRetryableError)).toBe(false)

      const tokenError = new AIError(AIErrorType.TOKEN_LIMIT_EXCEEDED, 'Token limit')
      expect(isRetryableError(tokenError)).toBe(false)
    })

    it('should return true for unknown errors', () => {
      expect(isRetryableError(new Error('Unknown error'))).toBe(true)
    })
  })

  describe('isNonRetryableError', () => {
    it('should return true for non-retryable errors', () => {
      const apiKeyError = new AIError(AIErrorType.API_KEY_INVALID, 'Invalid API key')
      expect(isNonRetryableError(apiKeyError)).toBe(true)

      const quotaError = new AIError(AIErrorType.QUOTA_EXCEEDED, 'Quota exceeded')
      expect(isNonRetryableError(quotaError)).toBe(true)

      const tokenError = new AIError(AIErrorType.TOKEN_LIMIT_EXCEEDED, 'Token limit')
      expect(isNonRetryableError(tokenError)).toBe(true)
    })

    it('should return false for retryable errors', () => {
      const networkError = new AIError(AIErrorType.NETWORK_ERROR, 'Network error')
      expect(isNonRetryableError(networkError)).toBe(false)

      const timeoutError = new AIError(AIErrorType.TIMEOUT, 'Timeout')
      expect(isNonRetryableError(timeoutError)).toBe(false)
    })

    it('should return false for unknown errors', () => {
      expect(isNonRetryableError(new Error('Unknown error'))).toBe(false)
    })
  })
})
