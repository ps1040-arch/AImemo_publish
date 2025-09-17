// lib/ai/gemini-client.ts
// Gemini API 클라이언트 래퍼 클래스 및 헬스체크 기능
// Google Gemini API를 안전하고 효율적으로 사용하기 위한 래퍼 클래스
// 관련 파일: lib/ai/types.ts, lib/ai/config.ts, lib/ai/utils.ts, lib/ai/errors.ts

import { GoogleGenAI } from '@google/genai'
import { 
  GeminiConfig, 
  GeminiRequest, 
  GeminiResponse, 
  AIService, 
  HealthCheckResult,
  APIUsageLog 
} from './types'
import { getGeminiConfig, validateEnvironment } from './config'
import { 
  estimateTokens, 
  validateTokenLimit, 
  logAPIUsage,
  withRetry,
  sanitizeForLogging 
} from './utils'
import { createAIError, AIError, AIErrorType } from './errors'

export class GeminiClient implements AIService {
  private client: GoogleGenAI
  private config: GeminiConfig
  private lastHealthCheck: Date | null = null
  private healthCheckCache: HealthCheckResult | null = null

  constructor() {
    try {
      // 환경변수 검증을 건너뛰고 직접 설정
      this.config = getGeminiConfig()
      this.client = new GoogleGenAI({
        apiKey: this.config.apiKey
      })
    } catch (error) {
      throw createAIError(error)
    }
  }

  async generateText(prompt: string, options: Partial<GeminiRequest> = {}): Promise<GeminiResponse> {
    const startTime = Date.now()
    
    try {
      // 입력 검증
      if (!prompt || prompt.trim().length === 0) {
        throw new AIError(
          AIErrorType.VALIDATION_ERROR,
          'Prompt cannot be empty',
          undefined,
          undefined,
          false,
          '입력 내용이 비어있습니다. 내용을 입력해주세요.'
        )
      }

      // 토큰 수 검증
      const inputTokens = estimateTokens(prompt)
      const maxTokens = options.maxTokens || this.config.maxTokens
      
      if (!validateTokenLimit(inputTokens, maxTokens)) {
        const availableTokens = Math.max(0, maxTokens - 2000)
        throw new AIError(
          AIErrorType.TOKEN_LIMIT_EXCEEDED,
          `Input too long. Estimated tokens: ${inputTokens}, max allowed: ${availableTokens}`,
          undefined,
          undefined,
          false,
          '내용이 너무 깁니다. 노트를 더 짧게 작성해주세요.'
        )
      }

      // API 호출
      const response = await withRetry(async () => {
        return await this.client.models.generateContent({
          model: this.config.model,
          contents: [{ parts: [{ text: prompt }] }],
          config: {
            maxOutputTokens: maxTokens,
            temperature: options.temperature || 0.7,
            topP: options.topP || 0.8,
            topK: options.topK || 40
          }
        })
      })

      const endTime = Date.now()
      const latencyMs = endTime - startTime
      
      // 응답 구조 확인을 위한 로깅
      if (this.config.debug) {
        console.log('Gemini API Response:', JSON.stringify(response, null, 2))
      }
      
      // 응답에서 텍스트 추출
      const outputText = response?.candidates?.[0]?.content?.parts?.[0]?.text || 
                        response?.text || 
                        ''
      
      // 응답 검증
      if (!outputText || outputText.trim().length === 0) {
        throw new AIError(
          AIErrorType.EMPTY_RESPONSE,
          'AI generated empty response',
          response,
          undefined,
          true,
          'AI가 응답을 생성하지 못했습니다. 다시 시도해주세요.'
        )
      }
      
      const outputTokens = estimateTokens(outputText)
      const totalTokens = inputTokens + outputTokens

      // 사용량 로깅
      const usageLog: APIUsageLog = {
        timestamp: new Date(),
        model: this.config.model,
        inputTokens,
        outputTokens,
        latencyMs,
        success: true
      }
      logAPIUsage(usageLog)

      return {
        text: outputText,
        usage: {
          inputTokens,
          outputTokens,
          totalTokens
        },
        finishReason: response?.candidates?.[0]?.finishReason || 'stop',
        safetyRatings: response?.candidates?.[0]?.safetyRatings?.map((rating) => ({
          category: rating.category?.toString() || 'UNKNOWN',
          probability: rating.probability?.toString() || 'UNKNOWN'
        }))
      }

    } catch (error) {
      const endTime = Date.now()
      const latencyMs = endTime - startTime
      const inputTokens = estimateTokens(prompt)

      // 에러 로깅
      const errorLog: APIUsageLog = {
        timestamp: new Date(),
        model: this.config.model,
        inputTokens,
        outputTokens: 0,
        latencyMs,
        success: false,
        error: sanitizeForLogging(String(error))
      }
      logAPIUsage(errorLog)

      throw createAIError(error)
    }
  }

  async healthCheck(): Promise<boolean> {
    // 캐시된 헬스체크 결과가 5분 이내라면 재사용
    if (this.healthCheckCache && this.lastHealthCheck) {
      const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000)
      if (this.lastHealthCheck > fiveMinutesAgo) {
        return this.healthCheckCache.isHealthy
      }
    }

    const startTime = Date.now()
    
    try {
      // 환경변수 확인 (더 안전한 방법)
      const apiKey = process.env.GEMINI_API_KEY || this.config?.apiKey
      if (!apiKey) {
        console.error('GEMINI_API_KEY not found in environment variables')
        console.error('Available env vars:', Object.keys(process.env).filter(key => key.includes('GEMINI')))
        throw new AIError(
          AIErrorType.API_KEY_INVALID,
          'GEMINI_API_KEY environment variable is not set',
          undefined,
          undefined,
          false,
          'API 키에 문제가 있습니다. 관리자에게 문의해주세요.'
        )
      }

      const result = await this.generateText('Hello')
      const endTime = Date.now()
      
      this.healthCheckCache = {
        isHealthy: !!result.text,
        responseTime: endTime - startTime,
        lastChecked: new Date()
      }
      
      this.lastHealthCheck = new Date()
      return this.healthCheckCache.isHealthy
      
    } catch (error) {
      this.healthCheckCache = {
        isHealthy: false,
        responseTime: Date.now() - startTime,
        error: sanitizeForLogging(String(error)),
        lastChecked: new Date()
      }
      
      this.lastHealthCheck = new Date()
      return false
    }
  }

  async getHealthStatus(): Promise<HealthCheckResult> {
    const isHealthy = await this.healthCheck()
    return this.healthCheckCache || {
      isHealthy,
      responseTime: 0,
      lastChecked: new Date()
    }
  }

  estimateTokens(text: string): number {
    return estimateTokens(text)
  }

  getConfig(): GeminiConfig {
    return { ...this.config }
  }

  async testConnection(): Promise<{ success: boolean; message: string; responseTime: number }> {
    const startTime = Date.now()
    
    try {
      await this.generateText('Test connection')
      const endTime = Date.now()
      
      return {
        success: true,
        message: 'Connection successful',
        responseTime: endTime - startTime
      }
    } catch (error) {
      const endTime = Date.now()
      
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Unknown error',
        responseTime: endTime - startTime
      }
    }
  }
}

// 싱글톤 인스턴스 생성
let geminiClientInstance: GeminiClient | null = null

export function getGeminiClient(): GeminiClient {
  if (!geminiClientInstance) {
    geminiClientInstance = new GeminiClient()
  }
  return geminiClientInstance
}

export function resetGeminiClient(): void {
  geminiClientInstance = null
}
