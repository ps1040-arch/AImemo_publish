// __tests__/ai/use-ai-status.test.ts
// AI 상태 관리 훅 테스트
// useAIStatus 훅의 상태 전환, 에러 처리, 타임아웃 기능을 테스트
// 관련 파일: lib/ai/use-ai-status.ts, lib/ai/status-manager.ts

import { renderHook, act } from '@testing-library/react'
import { useAIStatus, useAITask } from '@/lib/ai/use-ai-status'

// Mock timers for timeout testing
jest.useFakeTimers()

describe('useAIStatus', () => {
  beforeEach(() => {
    jest.clearAllTimers()
  })

  afterEach(() => {
    jest.runOnlyPendingTimers()
  })

  it('should initialize with idle status', () => {
    const { result } = renderHook(() => useAIStatus())
    
    expect(result.current.status).toBe('idle')
    expect(result.current.isIdle).toBe(true)
    expect(result.current.isLoading).toBe(false)
    expect(result.current.isSuccess).toBe(false)
    expect(result.current.isError).toBe(false)
  })

  it('should transition to loading state', () => {
    const { result } = renderHook(() => useAIStatus())
    
    act(() => {
      result.current.setLoading()
    })
    
    expect(result.current.status).toBe('loading')
    expect(result.current.isLoading).toBe(true)
    expect(result.current.startTime).toBeDefined()
  })

  it('should transition to success state', () => {
    const { result } = renderHook(() => useAIStatus())
    
    act(() => {
      result.current.setLoading()
      result.current.setSuccess()
    })
    
    expect(result.current.status).toBe('success')
    expect(result.current.isSuccess).toBe(true)
    expect(result.current.progress).toBe(100)
  })

  it('should transition to error state', () => {
    const { result } = renderHook(() => useAIStatus())
    const error = {
      type: 'api_error' as const,
      message: 'Test error',
      details: 'Test details'
    }
    
    act(() => {
      result.current.setLoading()
      result.current.setError(error)
    })
    
    expect(result.current.status).toBe('error')
    expect(result.current.isError).toBe(true)
    expect(result.current.error).toEqual(error)
  })

  it('should handle progress updates', () => {
    const { result } = renderHook(() => useAIStatus())
    
    act(() => {
      result.current.setLoading()
    })
    
    act(() => {
      result.current.setProgress(50)
    })
    
    expect(result.current.progress).toBe(50)
  })

  it.skip('should handle timeout', () => {
    const onTimeout = jest.fn()
    const { result } = renderHook(() => useAIStatus({ timeoutMs: 1000, onTimeout }))
    
    act(() => {
      result.current.setLoading()
    })
    
    expect(result.current.status).toBe('loading')
    
    // Advance timers to trigger timeout
    act(() => {
      jest.advanceTimersByTime(1000)
    })
    
    // The status should be error after timeout
    expect(result.current.status).toBe('error')
    expect(result.current.error?.type).toBe('timeout')
    expect(onTimeout).toHaveBeenCalled()
  })

  it('should reset to idle state', () => {
    const { result } = renderHook(() => useAIStatus())
    
    act(() => {
      result.current.setLoading()
      result.current.setSuccess()
      result.current.reset()
    })
    
    expect(result.current.status).toBe('idle')
    expect(result.current.isIdle).toBe(true)
  })

  it('should calculate elapsed time', () => {
    const { result } = renderHook(() => useAIStatus())
    
    act(() => {
      result.current.setLoading()
    })
    
    // Advance timers to simulate time passing
    act(() => {
      jest.advanceTimersByTime(1000)
    })
    
    // The elapsed time should be calculated based on the actual time difference
    // Since we're using fake timers, we need to check if the time is being tracked
    expect(result.current.elapsedTime).toBeGreaterThan(0)
  })
})

describe('useAITask', () => {
  it('should execute task and handle success', async () => {
    const mockTask = jest.fn().mockResolvedValue('success')
    const { result } = renderHook(() => useAITask(mockTask))
    
    let taskResult: string | null = null
    
    await act(async () => {
      taskResult = await result.current.execute()
    })
    
    expect(taskResult).toBe('success')
    expect(result.current.isSuccess).toBe(true)
    expect(mockTask).toHaveBeenCalled()
  })

  it('should execute task and handle error', async () => {
    const mockTask = jest.fn().mockRejectedValue(new Error('Task failed'))
    const { result } = renderHook(() => useAITask(mockTask))
    
    let taskResult: string | null = null
    
    await act(async () => {
      taskResult = await result.current.execute()
    })
    
    expect(taskResult).toBe(null)
    expect(result.current.isError).toBe(true)
    expect(result.current.error?.message).toBe('Task failed')
  })

  it('should simulate progress during task execution', async () => {
    const mockTask = jest.fn().mockImplementation(() => 
      new Promise(resolve => setTimeout(resolve, 100))
    )
    const { result } = renderHook(() => useAITask(mockTask))
    
    await act(async () => {
      const promise = result.current.execute()
      
      // Advance timers to simulate progress
      jest.advanceTimersByTime(50)
      await Promise.resolve() // Allow progress updates
      
      jest.advanceTimersByTime(50)
      await promise
    })
    
    expect(result.current.isSuccess).toBe(true)
  })
})
