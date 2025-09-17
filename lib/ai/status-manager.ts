// lib/ai/status-manager.ts
// AI 처리 상태 관리 시스템
// AI 요약 및 태그 생성 과정의 상태를 관리하고 UI에 표시하기 위한 상태 관리 시스템
// 관련 파일: components/ai/loading-indicator.tsx, components/ai/error-display.tsx, components/ai/success-display.tsx

export type AIProcessStatus = 'idle' | 'loading' | 'success' | 'error'

export type AIErrorType = 'api_error' | 'timeout' | 'token_limit' | 'network_error' | 'unknown'

export interface AIStatusState {
  status: AIProcessStatus
  error?: {
    type: AIErrorType
    message: string
    details?: string
  }
  progress?: number // 0-100
  startTime?: number
  timeoutId?: NodeJS.Timeout
}

export interface AIStatusActions {
  setLoading: () => void
  setSuccess: () => void
  setError: (error: { type: AIErrorType; message: string; details?: string }) => void
  setIdle: () => void
  setProgress: (progress: number) => void
  clearTimeout: () => void
  reset: () => void
}

export interface AIStatusConfig {
  timeoutMs?: number
  showProgress?: boolean
  onTimeout?: () => void
  onError?: (error: AIStatusState['error']) => void
  onSuccess?: () => void
}

export class AIStatusManager {
  private state: AIStatusState
  private config: AIStatusConfig
  private listeners: Set<(state: AIStatusState) => void> = new Set()

  constructor(config: AIStatusConfig = {}) {
    this.config = {
      timeoutMs: 10000, // 10초 기본 타임아웃
      showProgress: true,
      ...config
    }
    
    this.state = {
      status: 'idle'
    }
  }

  subscribe(listener: (state: AIStatusState) => void): () => void {
    this.listeners.add(listener)
    return () => this.listeners.delete(listener)
  }

  private notify(): void {
    this.listeners.forEach(listener => listener(this.state))
  }

  setLoading(): void {
    this.clearTimeout()
    this.state = {
      status: 'loading',
      startTime: Date.now(),
      progress: 0
    }
    
    // 타임아웃 설정
    if (this.config.timeoutMs) {
      this.state.timeoutId = setTimeout(() => {
        this.state = {
          ...this.state,
          status: 'error',
          error: {
            type: 'timeout',
            message: 'AI 처리 시간이 예상보다 오래 걸리고 있습니다.',
            details: '잠시 후 다시 시도해주세요.'
          }
        }
        this.config.onTimeout?.()
        this.notify()
      }, this.config.timeoutMs)
    }
    
    this.notify()
  }

  setSuccess(): void {
    this.clearTimeout()
    this.state = {
      ...this.state,
      status: 'success',
      progress: 100
    }
    this.config.onSuccess?.()
    this.notify()
  }

  setError(error: { type: AIErrorType; message: string; details?: string }): void {
    this.clearTimeout()
    this.state = {
      ...this.state,
      status: 'error',
      error
    }
    this.config.onError?.(error)
    this.notify()
  }

  setIdle(): void {
    this.clearTimeout()
    this.state = {
      status: 'idle'
    }
    this.notify()
  }

  setProgress(progress: number): void {
    if (this.state.status === 'loading') {
      this.state = {
        ...this.state,
        progress: Math.max(0, Math.min(100, progress))
      }
      this.notify()
    }
  }

  clearTimeout(): void {
    if (this.state.timeoutId) {
      clearTimeout(this.state.timeoutId)
      this.state.timeoutId = undefined
    }
  }

  reset(): void {
    this.clearTimeout()
    this.state = {
      status: 'idle'
    }
    this.notify()
  }

  getState(): AIStatusState {
    return { ...this.state }
  }

  getElapsedTime(): number {
    if (!this.state.startTime) return 0
    return Date.now() - this.state.startTime
  }

  isTimedOut(): boolean {
    if (!this.config.timeoutMs || !this.state.startTime) return false
    return this.getElapsedTime() > this.config.timeoutMs
  }
}

// React 훅으로 사용하기 위한 헬퍼 함수들
export function createAIStatusManager(config?: AIStatusConfig): AIStatusManager {
  return new AIStatusManager(config)
}

export function getErrorMessage(errorType: AIErrorType): string {
  const messages: Record<AIErrorType, string> = {
    api_error: 'AI 서비스에 일시적인 문제가 발생했습니다.',
    timeout: '요청 시간이 초과되었습니다.',
    token_limit: '입력 내용이 너무 길어서 처리할 수 없습니다.',
    network_error: '네트워크 연결을 확인해주세요.',
    unknown: '알 수 없는 오류가 발생했습니다.'
  }
  
  return messages[errorType] || messages.unknown
}

export function getErrorIcon(errorType: AIErrorType): string {
  const icons: Record<AIErrorType, string> = {
    api_error: '⚠️',
    timeout: '⏰',
    token_limit: '📝',
    network_error: '🌐',
    unknown: '❌'
  }
  
  return icons[errorType] || icons.unknown
}
