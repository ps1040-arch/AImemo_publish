// lib/ai/errors.ts
// AI 처리 에러 타입 정의 및 에러 클래스 구현
// AI 서비스에서 발생할 수 있는 다양한 에러 상황을 타입 안전하게 처리하기 위해 존재
// 관련 파일: lib/ai/gemini-client.ts, lib/ai/types.ts, components/ai/error-display.tsx

export enum AIErrorType {
  // API 관련 에러
  API_KEY_INVALID = 'API_KEY_INVALID',
  QUOTA_EXCEEDED = 'QUOTA_EXCEEDED',
  RATE_LIMIT_EXCEEDED = 'RATE_LIMIT_EXCEEDED',
  INVALID_REQUEST = 'INVALID_REQUEST',
  
  // 네트워크 관련 에러
  NETWORK_ERROR = 'NETWORK_ERROR',
  TIMEOUT = 'TIMEOUT',
  CONNECTION_LOST = 'CONNECTION_LOST',
  
  // 토큰 관련 에러
  TOKEN_LIMIT_EXCEEDED = 'TOKEN_LIMIT_EXCEEDED',
  CONTENT_TOO_LONG = 'CONTENT_TOO_LONG',
  
  // 응답 관련 에러
  EMPTY_RESPONSE = 'EMPTY_RESPONSE',
  INVALID_RESPONSE_FORMAT = 'INVALID_RESPONSE_FORMAT',
  CONTENT_FILTERED = 'CONTENT_FILTERED',
  
  // 시스템 관련 에러
  DATABASE_ERROR = 'DATABASE_ERROR',
  VALIDATION_ERROR = 'VALIDATION_ERROR',
  UNKNOWN = 'UNKNOWN'
}

// 기존 GeminiErrorType과의 호환성을 위한 별칭
export const GeminiErrorType = AIErrorType

export class AIError extends Error {
  constructor(
    public type: AIErrorType,
    message: string,
    public originalError?: unknown,
    public statusCode?: number,
    public retryable: boolean = true,
    public userMessage?: string
  ) {
    super(message)
    this.name = 'AIError'
  }
}

// 기존 GeminiError와의 호환성을 위한 별칭
export const GeminiError = AIError

export function isNonRetryableError(error: unknown): boolean {
  if (error instanceof AIError) {
    return [
      AIErrorType.API_KEY_INVALID,
      AIErrorType.QUOTA_EXCEEDED,
      AIErrorType.CONTENT_FILTERED,
      AIErrorType.INVALID_REQUEST,
      AIErrorType.TOKEN_LIMIT_EXCEEDED,
      AIErrorType.CONTENT_TOO_LONG,
      AIErrorType.VALIDATION_ERROR
    ].includes(error.type)
  }
  return false
}

export function isRetryableError(error: unknown): boolean {
  if (error instanceof AIError) {
    return error.retryable && !isNonRetryableError(error)
  }
  return true // 알 수 없는 에러는 재시도 가능으로 간주
}

export function getErrorUserMessage(error: unknown): string {
  if (error instanceof AIError && error.userMessage) {
    return error.userMessage
  }
  
  if (error instanceof AIError) {
    return getDefaultUserMessage(error.type)
  }
  
  return '알 수 없는 오류가 발생했습니다. 잠시 후 다시 시도해주세요.'
}

export function getDefaultUserMessage(errorType: AIErrorType): string {
  const messages: Record<AIErrorType, string> = {
    [AIErrorType.API_KEY_INVALID]: 'API 키에 문제가 있습니다. 관리자에게 문의해주세요.',
    [AIErrorType.QUOTA_EXCEEDED]: 'API 사용량이 초과되었습니다. 잠시 후 다시 시도해주세요.',
    [AIErrorType.RATE_LIMIT_EXCEEDED]: '요청이 너무 많습니다. 잠시 후 다시 시도해주세요.',
    [AIErrorType.INVALID_REQUEST]: '잘못된 요청입니다. 페이지를 새로고침해주세요.',
    [AIErrorType.NETWORK_ERROR]: '네트워크 연결에 문제가 있습니다. 인터넷 연결을 확인해주세요.',
    [AIErrorType.TIMEOUT]: '요청 시간이 초과되었습니다. 다시 시도해주세요.',
    [AIErrorType.CONNECTION_LOST]: '연결이 끊어졌습니다. 다시 시도해주세요.',
    [AIErrorType.TOKEN_LIMIT_EXCEEDED]: '내용이 너무 깁니다. 노트를 더 짧게 작성해주세요.',
    [AIErrorType.CONTENT_TOO_LONG]: '내용이 너무 깁니다. 노트를 더 짧게 작성해주세요.',
    [AIErrorType.EMPTY_RESPONSE]: 'AI가 응답을 생성하지 못했습니다. 다시 시도해주세요.',
    [AIErrorType.INVALID_RESPONSE_FORMAT]: 'AI 응답 형식에 문제가 있습니다. 다시 시도해주세요.',
    [AIErrorType.CONTENT_FILTERED]: '내용이 필터링되었습니다. 다른 내용으로 시도해주세요.',
    [AIErrorType.DATABASE_ERROR]: '데이터베이스 오류가 발생했습니다. 잠시 후 다시 시도해주세요.',
    [AIErrorType.VALIDATION_ERROR]: '입력 데이터에 문제가 있습니다. 내용을 확인해주세요.',
    [AIErrorType.UNKNOWN]: '알 수 없는 오류가 발생했습니다. 잠시 후 다시 시도해주세요.'
  }
  
  return messages[errorType] || messages[AIErrorType.UNKNOWN]
}

export function createAIError(error: unknown): AIError {
  if (error instanceof AIError) {
    return error
  }

  const message = (error && typeof error === 'object' && 'message' in error && typeof error.message === 'string') 
    ? error.message 
    : 'Unknown error occurred'
  const statusCode = (error && typeof error === 'object' && ('status' in error || 'statusCode' in error))
    ? (('status' in error && typeof error.status === 'number') ? error.status : 
       ('statusCode' in error && typeof error.statusCode === 'number') ? error.statusCode : undefined)
    : undefined

  // Google AI API 에러 코드 매핑
  if (statusCode === 401) {
    return new AIError(AIErrorType.API_KEY_INVALID, 'Invalid API key', error, statusCode, false, 'API 키에 문제가 있습니다. 관리자에게 문의해주세요.')
  }
  
  if (statusCode === 429) {
    return new AIError(AIErrorType.RATE_LIMIT_EXCEEDED, 'Rate limit exceeded', error, statusCode, true, '요청이 너무 많습니다. 잠시 후 다시 시도해주세요.')
  }
  
  if (statusCode === 400) {
    return new AIError(AIErrorType.INVALID_REQUEST, 'Invalid request', error, statusCode, false, '잘못된 요청입니다. 페이지를 새로고침해주세요.')
  }
  
  if (statusCode === 403) {
    return new AIError(AIErrorType.QUOTA_EXCEEDED, 'Quota exceeded', error, statusCode, true, 'API 사용량이 초과되었습니다. 잠시 후 다시 시도해주세요.')
  }
  
  if (error && typeof error === 'object' && (
    ('code' in error && error.code === 'TIMEOUT') || 
    ('name' in error && error.name === 'TimeoutError')
  )) {
    return new AIError(AIErrorType.TIMEOUT, 'Request timeout', error, statusCode, true, '요청 시간이 초과되었습니다. 다시 시도해주세요.')
  }
  
  if (error && typeof error === 'object' && 'code' in error && (
    error.code === 'ENOTFOUND' || error.code === 'ECONNREFUSED'
  )) {
    return new AIError(AIErrorType.NETWORK_ERROR, 'Network error', error, statusCode, true, '네트워크 연결에 문제가 있습니다. 인터넷 연결을 확인해주세요.')
  }

  // 토큰 제한 관련 에러 감지
  if (message.toLowerCase().includes('token') && message.toLowerCase().includes('limit')) {
    return new AIError(AIErrorType.TOKEN_LIMIT_EXCEEDED, message, error, statusCode, false, '내용이 너무 깁니다. 노트를 더 짧게 작성해주세요.')
  }

  // 빈 응답 에러 감지
  if (message.toLowerCase().includes('empty') || message.toLowerCase().includes('no response')) {
    return new AIError(AIErrorType.EMPTY_RESPONSE, message, error, statusCode, true, 'AI가 응답을 생성하지 못했습니다. 다시 시도해주세요.')
  }

  return new AIError(AIErrorType.UNKNOWN, message, error, statusCode, true, '알 수 없는 오류가 발생했습니다. 잠시 후 다시 시도해주세요.')
}

// 기존 함수와의 호환성을 위한 별칭
export const createGeminiError = createAIError
