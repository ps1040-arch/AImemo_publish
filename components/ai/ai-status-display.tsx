// components/ai/ai-status-display.tsx
// AI 처리 상태를 통합적으로 표시하는 컴포넌트
// 로딩, 성공, 에러 상태를 모두 처리하는 통합 상태 디스플레이
// 관련 파일: components/ai/loading-indicator.tsx, components/ai/error-display.tsx, components/ai/success-display.tsx

'use client'

import { LoadingIndicator } from './loading-indicator'
import { ErrorDisplay } from './error-display'
import { SuccessDisplay } from './success-display'
import { AIProcessStatus, AIErrorType } from '@/lib/ai/status-manager'
import { cn } from '@/lib/utils'

interface AIStatusDisplayProps {
  status: AIProcessStatus
  error?: {
    type: AIErrorType
    message: string
    details?: string
  }
  progress?: number
  message?: string
  onRetry?: () => void
  onDismiss?: () => void
  onAction?: () => void
  actionLabel?: string
  size?: 'sm' | 'md' | 'lg'
  variant?: 'default' | 'minimal' | 'detailed' | 'celebration'
  className?: string
}

export function AIStatusDisplay({
  status,
  error,
  progress = 0,
  message,
  onRetry,
  onDismiss,
  onAction,
  actionLabel,
  size = 'md',
  variant = 'default',
  className
}: AIStatusDisplayProps) {
  if (status === 'idle') {
    return null
  }

  if (status === 'loading') {
    return (
      <LoadingIndicator
        progress={progress}
        message={message || 'AI가 처리 중입니다...'}
        showProgress={true}
        size={size}
        variant={variant === 'celebration' ? 'default' : variant}
        className={className}
      />
    )
  }

  if (status === 'error' && error) {
    return (
      <ErrorDisplay
        error={error}
        onRetry={onRetry}
        onDismiss={onDismiss}
        size={size}
        variant={variant === 'celebration' ? 'default' : variant}
        className={className}
      />
    )
  }

  if (status === 'success') {
    return (
      <SuccessDisplay
        message={message || 'AI 처리가 완료되었습니다!'}
        onDismiss={onDismiss}
        onAction={onAction}
        actionLabel={actionLabel}
        size={size}
        variant={variant}
        className={className}
      />
    )
  }

  return null
}

// AI 상태별 아이콘 컴포넌트
export function AIStatusIcon({ 
  status, 
  size = 'md' 
}: { 
  status: AIProcessStatus
  size?: 'sm' | 'md' | 'lg' 
}) {
  const sizeClasses = {
    sm: 'h-4 w-4',
    md: 'h-5 w-5',
    lg: 'h-6 w-6'
  }

  if (status === 'loading') {
    return (
      <div 
        data-testid="loading-icon"
        className={cn('animate-spin rounded-full border-2 border-blue-500 border-t-transparent', sizeClasses[size])} 
      />
    )
  }

  if (status === 'success') {
    return (
      <div 
        data-testid="success-icon"
        className={cn('rounded-full bg-green-500 flex items-center justify-center', sizeClasses[size])}
      >
        <svg className="h-3/4 w-3/4 text-white" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
        </svg>
      </div>
    )
  }

  if (status === 'error') {
    return (
      <div 
        data-testid="error-icon"
        className={cn('rounded-full bg-red-500 flex items-center justify-center', sizeClasses[size])}
      >
        <svg className="h-3/4 w-3/4 text-white" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
        </svg>
      </div>
    )
  }

  return null
}

// AI 상태별 배지 컴포넌트
export function AIStatusBadge({ 
  status, 
  className 
}: { 
  status: AIProcessStatus
  className?: string 
}) {
  const statusConfig = {
    idle: { label: '대기', color: 'bg-gray-100 text-gray-800' },
    loading: { label: '처리중', color: 'bg-blue-100 text-blue-800' },
    success: { label: '완료', color: 'bg-green-100 text-green-800' },
    error: { label: '오류', color: 'bg-red-100 text-red-800' }
  }

  const config = statusConfig[status]
  if (!config) return null

  return (
    <span className={cn(
      'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium',
      config.color,
      className
    )}>
      <AIStatusIcon status={status} size="sm" />
      <span className="ml-1">{config.label}</span>
    </span>
  )
}
