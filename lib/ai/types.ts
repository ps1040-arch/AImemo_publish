// lib/ai/types.ts
// Gemini API 요청/응답 타입 정의 및 AI 서비스 공통 인터페이스
// AI 서비스의 타입 안전성을 보장하고 일관된 인터페이스를 제공하기 위해 존재
// 관련 파일: lib/ai/gemini-client.ts, lib/ai/config.ts, lib/ai/utils.ts

export interface GeminiConfig {
  apiKey: string
  model: string
  maxTokens: number
  timeout: number
  debug: boolean
  rateLimitPerMinute: number
}

export interface GeminiRequest {
  prompt: string
  maxTokens?: number
  temperature?: number
  topP?: number
  topK?: number
}

export interface GeminiResponse {
  text: string
  usage: {
    inputTokens: number
    outputTokens: number
    totalTokens: number
  }
  finishReason: string
  safetyRatings?: Array<{
    category: string
    probability: string
  }>
}

export interface APIUsageLog {
  timestamp: Date
  model: string
  inputTokens: number
  outputTokens: number
  latencyMs: number
  success: boolean
  error?: string
  userId?: string
}

export interface AIService {
  generateText(prompt: string, options?: Partial<GeminiRequest>): Promise<GeminiResponse>
  healthCheck(): Promise<boolean>
  estimateTokens(text: string): number
}

export interface RetryOptions {
  maxRetries: number
  backoffMs: number
  exponentialBackoff: boolean
}

export interface TokenUsage {
  inputTokens: number
  outputTokens: number
  totalTokens: number
  estimatedCost: number
}

export interface HealthCheckResult {
  isHealthy: boolean
  responseTime: number
  error?: string
  lastChecked: Date
}
