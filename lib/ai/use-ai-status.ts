// lib/ai/use-ai-status.ts
// AI 상태 관리를 위한 React 훅
// AI 처리 상태를 관리하고 UI 컴포넌트에서 사용하기 위한 커스텀 훅
// 관련 파일: lib/ai/status-manager.ts, components/ai/loading-indicator.tsx

'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { AIStatusManager, AIStatusState, AIStatusConfig, AIErrorType } from './status-manager'

export function useAIStatus(config?: AIStatusConfig) {
  const [state, setState] = useState<AIStatusState>({ status: 'idle' })
  const managerRef = useRef<AIStatusManager | null>(null)

  // 매니저 초기화
  useEffect(() => {
    managerRef.current = new AIStatusManager(config)
    
    const unsubscribe = managerRef.current.subscribe(setState)
    
    return () => {
      unsubscribe()
      managerRef.current?.reset()
    }
  }, [config])

  const actions = {
    setLoading: useCallback(() => {
      managerRef.current?.setLoading()
    }, []),

    setSuccess: useCallback(() => {
      managerRef.current?.setSuccess()
    }, []),

    setError: useCallback((error: { type: AIErrorType; message: string; details?: string }) => {
      managerRef.current?.setError(error)
    }, []),

    setIdle: useCallback(() => {
      managerRef.current?.setIdle()
    }, []),

    setProgress: useCallback((progress: number) => {
      managerRef.current?.setProgress(progress)
    }, []),

    reset: useCallback(() => {
      managerRef.current?.reset()
    }, [])
  }

  return {
    ...state,
    ...actions,
    isIdle: state.status === 'idle',
    isLoading: state.status === 'loading',
    isSuccess: state.status === 'success',
    isError: state.status === 'error',
    get elapsedTime() {
      return managerRef.current?.getElapsedTime() || 0
    },
    get isTimedOut() {
      return managerRef.current?.isTimedOut() || false
    }
  }
}

// AI 작업을 실행하는 헬퍼 훅
export function useAITask<T = unknown>(
  taskFn: () => Promise<T>,
  config?: AIStatusConfig
) {
  const aiStatus = useAIStatus(config)

  const execute = useCallback(async (): Promise<T | null> => {
    try {
      aiStatus.setLoading()
      
      // 진행률 시뮬레이션 (실제 AI 작업에서는 정확한 진행률을 알기 어려움)
      const progressInterval = setInterval(() => {
        const elapsed = aiStatus.elapsedTime
        const progress = Math.min(90, (elapsed / 5000) * 100) // 5초에 90%까지
        aiStatus.setProgress(progress)
      }, 100)

      const result = await taskFn()
      
      clearInterval(progressInterval)
      aiStatus.setProgress(100)
      aiStatus.setSuccess()
      
      return result
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : '알 수 없는 오류가 발생했습니다.'
      
      // 에러 타입 분류
      let errorType: AIErrorType = 'unknown'
      if (errorMessage.includes('timeout') || errorMessage.includes('시간 초과')) {
        errorType = 'timeout'
      } else if (errorMessage.includes('token') || errorMessage.includes('토큰')) {
        errorType = 'token_limit'
      } else if (errorMessage.includes('network') || errorMessage.includes('네트워크')) {
        errorType = 'network_error'
      } else if (errorMessage.includes('API') || errorMessage.includes('api')) {
        errorType = 'api_error'
      }

      aiStatus.setError({
        type: errorType,
        message: errorMessage,
        details: error instanceof Error ? error.stack : undefined
      })
      
      return null
    }
  }, [taskFn, aiStatus])

  return {
    ...aiStatus,
    execute
  }
}
