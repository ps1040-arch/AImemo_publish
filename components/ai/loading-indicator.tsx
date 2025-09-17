// components/ai/loading-indicator.tsx
// AI 처리 중 로딩 상태를 표시하는 컴포넌트
// 스피너, 진행률 바, 로딩 메시지를 포함한 로딩 인디케이터
// 관련 파일: lib/ai/status-manager.ts, components/ui/skeleton.tsx

'use client'

import { Loader2, Clock, Zap } from 'lucide-react'
import { cn } from '@/lib/utils'

interface LoadingIndicatorProps {
  progress?: number
  message?: string
  showProgress?: boolean
  size?: 'sm' | 'md' | 'lg'
  variant?: 'default' | 'minimal' | 'detailed'
  className?: string
}

export function LoadingIndicator({
  progress = 0,
  message = 'AI가 처리 중입니다...',
  showProgress = true,
  size = 'md',
  variant = 'default',
  className
}: LoadingIndicatorProps) {
  const sizeClasses = {
    sm: 'h-4 w-4',
    md: 'h-6 w-6',
    lg: 'h-8 w-8'
  }

  const textSizeClasses = {
    sm: 'text-sm',
    md: 'text-base',
    lg: 'text-lg'
  }

  if (variant === 'minimal') {
    return (
      <div className={cn('flex items-center gap-2', className)}>
        <Loader2 className={cn('animate-spin text-blue-500', sizeClasses[size])} />
        <span className={cn('text-gray-600', textSizeClasses[size])}>
          {message}
        </span>
      </div>
    )
  }

  if (variant === 'detailed') {
    return (
      <div className={cn('flex flex-col items-center gap-4 p-6 bg-gray-50 rounded-lg', className)}>
        <div className="flex items-center gap-3">
          <div className="relative">
            <Loader2 className={cn('animate-spin text-blue-500', sizeClasses[size])} />
            <div className="absolute inset-0 rounded-full border-2 border-blue-200 animate-pulse" />
          </div>
          <div className="flex flex-col">
            <span className={cn('font-medium text-gray-900', textSizeClasses[size])}>
              {message}
            </span>
            <span className="text-sm text-gray-500">
              잠시만 기다려주세요...
            </span>
          </div>
        </div>
        
        {showProgress && (
          <div className="w-full max-w-xs">
            <div className="flex justify-between text-sm text-gray-600 mb-1">
              <span>진행률</span>
              <span>{Math.round(progress)}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className="bg-blue-500 h-2 rounded-full transition-all duration-300 ease-out"
                style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
              />
            </div>
          </div>
        )}
        
        <div className="flex items-center gap-2 text-xs text-gray-500">
          <Clock className="h-3 w-3" />
          <span>보통 3-5초 정도 소요됩니다</span>
        </div>
      </div>
    )
  }

  // default variant
  return (
    <div className={cn('flex items-center gap-3 p-4 bg-blue-50 rounded-lg border border-blue-200', className)}>
      <div className="flex-shrink-0">
        <Loader2 className={cn('animate-spin text-blue-500', sizeClasses[size])} />
      </div>
      
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-2">
          <Zap className="h-4 w-4 text-blue-500" />
          <span className={cn('font-medium text-blue-900', textSizeClasses[size])}>
            {message}
          </span>
        </div>
        
        {showProgress && (
          <div className="w-full">
            <div className="flex justify-between text-xs text-blue-700 mb-1">
              <span>처리 중</span>
              <span>{Math.round(progress)}%</span>
            </div>
            <div 
              className="w-full bg-blue-200 rounded-full h-1.5"
              role="progressbar"
              aria-valuenow={Math.min(100, Math.max(0, progress))}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div 
                className="bg-blue-500 h-1.5 rounded-full transition-all duration-300 ease-out"
                style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

// 스켈레톤 로딩 컴포넌트
export function LoadingSkeleton({ className }: { className?: string }) {
  return (
    <div className={cn('animate-pulse', className)}>
      <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg">
        <div className="h-6 w-6 bg-gray-300 rounded-full" />
        <div className="flex-1 space-y-2">
          <div className="h-4 bg-gray-300 rounded w-3/4" />
          <div className="h-2 bg-gray-300 rounded w-1/2" />
        </div>
      </div>
      <div className="text-center py-2">
        <span className="text-sm text-gray-500">AI가 처리 중입니다...</span>
      </div>
    </div>
  )
}
