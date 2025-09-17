// components/ai/retry-button.tsx
// AI 처리 재시도 버튼 컴포넌트
// 에러 발생 시 재시도 기능을 제공하는 버튼 컴포넌트
// 관련 파일: lib/ai/errors.ts, components/ui/button.tsx

'use client'

import { RefreshCw, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { isRetryableError } from '@/lib/ai/errors'

interface RetryButtonProps {
  onRetry: () => void
  isRetrying?: boolean
  error?: unknown
  disabled?: boolean
  size?: 'sm' | 'md' | 'lg'
  variant?: 'default' | 'outline' | 'ghost'
  className?: string
  children?: React.ReactNode
}

export function RetryButton({
  onRetry,
  isRetrying = false,
  error,
  disabled = false,
  size = 'sm',
  variant = 'outline',
  className,
  children
}: RetryButtonProps) {
  const canRetry = error ? isRetryableError(error) : true
  const isDisabled = disabled || isRetrying || !canRetry

  const sizeClasses = {
    sm: 'h-8 px-3 text-sm',
    md: 'h-10 px-4 text-base',
    lg: 'h-12 px-6 text-lg'
  }

  const iconSizes = {
    sm: 'h-3 w-3',
    md: 'h-4 w-4',
    lg: 'h-5 w-5'
  }

  return (
    <Button
      variant={variant}
      size={size === 'md' ? 'default' : size}
      onClick={onRetry}
      disabled={isDisabled}
      className={cn(
        'flex items-center gap-2',
        sizeClasses[size],
        isRetrying && 'cursor-not-allowed',
        !canRetry && 'opacity-50 cursor-not-allowed',
        className
      )}
    >
      {isRetrying ? (
        <Loader2 className={cn(iconSizes[size], 'animate-spin')} />
      ) : (
        <RefreshCw className={iconSizes[size]} />
      )}
      {children || (isRetrying ? '재시도 중...' : '다시 시도')}
    </Button>
  )
}

// 에러별 재시도 가능 여부 표시 컴포넌트
export function RetryStatus({ error }: { error: unknown }) {
  if (!error) return null

  const canRetry = isRetryableError(error)
  
  if (canRetry) {
    return (
      <div className="text-xs text-green-600 flex items-center gap-1">
        <div className="w-2 h-2 bg-green-500 rounded-full" />
        재시도 가능
      </div>
    )
  }

  return (
    <div className="text-xs text-red-600 flex items-center gap-1">
      <div className="w-2 h-2 bg-red-500 rounded-full" />
      재시도 불가
    </div>
  )
}
