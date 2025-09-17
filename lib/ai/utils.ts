// lib/ai/utils.ts
// AI 서비스 유틸리티 함수들 (토큰 계산, 사용량 로깅, 재시도 로직)
// AI 서비스의 공통 기능들을 모듈화하여 재사용성을 높이기 위해 존재
// 관련 파일: lib/ai/gemini-client.ts, lib/ai/types.ts, lib/ai/config.ts

import { APIUsageLog, TokenUsage, RetryOptions } from './types'
import { AIError, AIErrorType, isNonRetryableError as isNonRetryableErrorFromErrors } from './errors'

export function estimateTokens(text: string): number {
  // 한국어 텍스트의 경우 더 정확한 토큰 추정
  // 영어: 1 토큰 ≈ 4 문자
  // 한국어: 1 토큰 ≈ 2-3 문자 (더 많은 토큰 사용)
  const koreanChars = (text.match(/[가-힣]/g) || []).length
  const englishChars = text.length - koreanChars
  
  // 한국어는 2.5자당 1토큰, 영어는 4자당 1토큰으로 추정
  const koreanTokens = Math.ceil(koreanChars / 2.5)
  const englishTokens = Math.ceil(englishChars / 4)
  
  return koreanTokens + englishTokens
}

export function validateTokenLimit(
  inputTokens: number,
  maxTokens: number = 32768
): boolean {
  // 응답용 토큰도 고려하여 여유분 확보 (더 큰 여유분 제공)
  const reservedTokens = Math.min(4000, maxTokens * 0.2) // 최대 20% 또는 4000토큰 중 작은 값
  const availableTokens = Math.max(1000, maxTokens - reservedTokens) // 최소 1000토큰은 보장
  
  // 디버그 로그 추가
  if (process.env.NODE_ENV === 'development') {
    console.log(`[Token Validation] Input: ${inputTokens}, Max: ${maxTokens}, Reserved: ${reservedTokens}, Available: ${availableTokens}`)
  }
  
  return inputTokens <= availableTokens
}

export function calculateTokenUsage(
  inputText: string,
  outputText: string
): TokenUsage {
  const inputTokens = estimateTokens(inputText)
  const outputTokens = estimateTokens(outputText)
  const totalTokens = inputTokens + outputTokens
  
  // Gemini 2.0 Flash 가격 (2024년 기준, 100만 토큰당 $0.075)
  const costPerMillionTokens = 0.075
  const estimatedCost = (totalTokens / 1000000) * costPerMillionTokens

  return {
    inputTokens,
    outputTokens,
    totalTokens,
    estimatedCost
  }
}

export function logAPIUsage(log: APIUsageLog): void {
  // 개발 환경에서는 콘솔 출력
  if (process.env.NODE_ENV === 'development') {
    console.log('[Gemini API Usage]', {
      ...log,
      timestamp: log.timestamp.toISOString()
    })
  }

  // 프로덕션에서는 실제 로깅 시스템으로 전송
  // TODO: 로깅 시스템 연동 (예: Sentry, DataDog 등)
}

export async function withRetry<T>(
  operation: () => Promise<T>,
  options: RetryOptions = {
    maxRetries: 3,
    backoffMs: 1000,
    exponentialBackoff: true
  }
): Promise<T> {
  let lastError: Error

  for (let attempt = 1; attempt <= options.maxRetries; attempt++) {
    try {
      return await operation()
    } catch (error) {
      lastError = error as Error

      // 재시도 불가능한 에러는 즉시 throw
      if (isNonRetryableError(error)) {
        throw error
      }

      if (attempt < options.maxRetries) {
        const delay = options.exponentialBackoff 
          ? options.backoffMs * Math.pow(2, attempt - 1)
          : options.backoffMs
        await sleep(delay)
      }
    }
  }

  throw lastError!
}

export function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms))
}

export function isNonRetryableError(error: unknown): boolean {
  // 새로운 AIError 시스템 사용
  if (error instanceof AIError) {
    return isNonRetryableErrorFromErrors(error)
  }
  
  // 기존 에러 타입에 따른 재시도 가능 여부 판단 (하위 호환성)
  if (error && typeof error === 'object' && 'type' in error) {
    const nonRetryableTypes = [
      'API_KEY_INVALID',
      'QUOTA_EXCEEDED', 
      'CONTENT_FILTERED',
      'INVALID_REQUEST',
      'TOKEN_LIMIT_EXCEEDED',
      'CONTENT_TOO_LONG',
      'VALIDATION_ERROR'
    ]
    return nonRetryableTypes.includes(error.type as string)
  }
  
  // HTTP 상태 코드에 따른 판단
  if (error && typeof error === 'object') {
    const statusCode = ('status' in error && typeof error.status === 'number') ? error.status :
                      ('statusCode' in error && typeof error.statusCode === 'number') ? error.statusCode : undefined
    if (statusCode === 401 || statusCode === 403 || statusCode === 400) {
      return true
    }
  }
  
  return false
}

export function formatErrorForLogging(error: unknown): string {
  if (error instanceof Error) {
    return `${error.name}: ${error.message}`
  }
  return String(error)
}

export function sanitizeForLogging(text: string, maxLength: number = 100): string {
  // 로깅 시 민감한 정보 제거 및 길이 제한
  const sanitized = text
    .replace(/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g, '[EMAIL]')
    .replace(/\b\d{4}[\s-]?\d{4}[\s-]?\d{4}[\s-]?\d{4}\b/g, '[CARD]')
    .replace(/\b\d{3}-\d{2}-\d{4}\b/g, '[SSN]')
  
  return sanitized.length > maxLength 
    ? sanitized.substring(0, maxLength) + '...'
    : sanitized
}

// 타임아웃 처리 유틸리티
export function withTimeout<T>(
  promise: Promise<T>,
  timeoutMs: number = 10000
): Promise<T> {
  return Promise.race([
    promise,
    new Promise<never>((_, reject) => {
      setTimeout(() => {
        reject(new AIError(
          AIErrorType.TIMEOUT,
          `Operation timed out after ${timeoutMs}ms`,
          undefined,
          undefined,
          true,
          '요청 시간이 초과되었습니다. 다시 시도해주세요.'
        ))
      }, timeoutMs)
    })
  ])
}

// 에러 로깅 시스템
export interface ErrorLogEntry {
  id: string
  noteId?: string
  userId?: string
  errorType: AIErrorType
  errorMessage: string
  errorCode?: string
  statusCode?: number
  stackTrace?: string
  context?: Record<string, unknown>
  timestamp: Date
  retryable: boolean
}

export function logError(error: AIError, context?: Record<string, unknown>): ErrorLogEntry {
  const logEntry: ErrorLogEntry = {
    id: generateErrorId(),
    errorType: error.type,
    errorMessage: error.message,
    errorCode: error.statusCode?.toString(),
    statusCode: error.statusCode,
    stackTrace: error.stack,
    context: context ? sanitizeContextForLogging(context) : undefined,
    timestamp: new Date(),
    retryable: error.retryable
  }

  // 개발 환경에서는 콘솔 출력
  if (process.env.NODE_ENV === 'development') {
    console.error('[AI Error Log]', logEntry)
  }

  // 프로덕션에서는 실제 로깅 시스템으로 전송
  // TODO: 데이터베이스에 저장하거나 외부 로깅 서비스로 전송

  return logEntry
}

function generateErrorId(): string {
  return `error_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
}

function sanitizeContextForLogging(context: Record<string, unknown>): Record<string, unknown> {
  const sanitized: Record<string, unknown> = {}
  
  for (const [key, value] of Object.entries(context)) {
    if (typeof value === 'string') {
      sanitized[key] = sanitizeForLogging(value, 200)
    } else if (typeof value === 'object' && value !== null) {
      sanitized[key] = '[Object]'
    } else {
      sanitized[key] = value
    }
  }
  
  return sanitized
}

// 에러 복구 메커니즘
export interface RecoveryOptions {
  maxRetries: number
  backoffMs: number
  exponentialBackoff: boolean
  fallbackAction?: () => Promise<void>
}

export async function attemptRecovery<T>(
  operation: () => Promise<T>,
  options: RecoveryOptions = {
    maxRetries: 3,
    backoffMs: 1000,
    exponentialBackoff: true
  }
): Promise<T> {
  try {
    return await withRetry(operation, {
      maxRetries: options.maxRetries,
      backoffMs: options.backoffMs,
      exponentialBackoff: options.exponentialBackoff
    })
  } catch (error) {
    // 재시도 실패 시 폴백 액션 실행
    if (options.fallbackAction) {
      try {
        await options.fallbackAction()
      } catch (fallbackError) {
        console.error('Fallback action failed:', fallbackError)
      }
    }
    
    throw error
  }
}

// 토큰 제한 검증 강화
export function validateContentLength(content: string, maxLength: number = 8000): {
  isValid: boolean
  estimatedTokens: number
  error?: AIError
} {
  const estimatedTokens = estimateTokens(content)
  
  if (content.length > maxLength) {
    return {
      isValid: false,
      estimatedTokens,
      error: new AIError(
        AIErrorType.CONTENT_TOO_LONG,
        `Content length ${content.length} exceeds maximum ${maxLength} characters`,
        undefined,
        undefined,
        false,
        '내용이 너무 깁니다. 노트를 더 짧게 작성해주세요.'
      )
    }
  }
  
  if (!validateTokenLimit(estimatedTokens)) {
    return {
      isValid: false,
      estimatedTokens,
      error: new AIError(
        AIErrorType.TOKEN_LIMIT_EXCEEDED,
        `Estimated tokens ${estimatedTokens} exceed limit`,
        undefined,
        undefined,
        false,
        '내용이 너무 깁니다. 노트를 더 짧게 작성해주세요.'
      )
    }
  }
  
  return {
    isValid: true,
    estimatedTokens
  }
}
