// components/ai/success-display.tsx
// AI 처리 완료 시 성공 상태를 표시하는 컴포넌트
// 성공 메시지, 체크 아이콘, 성공 애니메이션을 포함한 성공 디스플레이
// 관련 파일: lib/ai/status-manager.ts, components/ui/button.tsx

'use client'

import { CheckCircle, Sparkles, Zap, Check } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { useEffect, useState } from 'react'

interface SuccessDisplayProps {
  message?: string
  details?: string
  onDismiss?: () => void
  onAction?: () => void
  actionLabel?: string
  size?: 'sm' | 'md' | 'lg'
  variant?: 'default' | 'minimal' | 'detailed' | 'celebration'
  showAnimation?: boolean
  className?: string
}

export function SuccessDisplay({
  message = 'AI 처리가 완료되었습니다!',
  details,
  onDismiss,
  onAction,
  actionLabel = '확인',
  size = 'md',
  variant = 'default',
  showAnimation = true,
  className
}: SuccessDisplayProps) {
  const [isVisible, setIsVisible] = useState(false)
  const [showCheckmark, setShowCheckmark] = useState(false)

  useEffect(() => {
    if (showAnimation) {
      // 체크마크 애니메이션을 위한 지연
      const timer1 = setTimeout(() => setShowCheckmark(true), 100)
      const timer2 = setTimeout(() => setIsVisible(true), 200)
      
      return () => {
        clearTimeout(timer1)
        clearTimeout(timer2)
      }
    } else {
      setIsVisible(true)
      setShowCheckmark(true)
    }
  }, [showAnimation])

  const sizeClasses = {
    sm: 'text-sm',
    md: 'text-base',
    lg: 'text-lg'
  }

  const iconSizeClasses = {
    sm: 'h-4 w-4',
    md: 'h-5 w-5',
    lg: 'h-6 w-6'
  }

  if (variant === 'minimal') {
    return (
      <div className={cn('flex items-center gap-2 text-green-600', className)}>
        <CheckCircle className={cn(iconSizeClasses[size], 'text-green-500')} />
        <span className={cn(sizeClasses[size])}>
          {message}
        </span>
        {onDismiss && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onDismiss}
            className="h-auto p-1 text-green-600 hover:text-green-700"
          >
            <Check className="h-3 w-3" />
          </Button>
        )}
      </div>
    )
  }

  if (variant === 'celebration') {
    return (
      <div className={cn('flex flex-col items-center gap-4 p-6 bg-gradient-to-r from-green-50 to-blue-50 rounded-lg border border-green-200', className)}>
        <div className="relative">
          <div className={cn(
            'flex items-center justify-center w-16 h-16 bg-green-500 rounded-full transition-all duration-500',
            showCheckmark ? 'scale-100 opacity-100' : 'scale-0 opacity-0'
          )}>
            <CheckCircle className="h-8 w-8 text-white" />
          </div>
          {showAnimation && (
            <div className="absolute inset-0 rounded-full border-4 border-green-300 animate-ping" />
          )}
        </div>
        
        <div className="text-center">
          <h3 className={cn('font-bold text-green-900 mb-2', sizeClasses[size])}>
            🎉 {message}
          </h3>
          {details && (
            <p className="text-sm text-green-700">
              {details}
            </p>
          )}
        </div>
        
        <div className="flex gap-2">
          {onAction && (
            <Button
              onClick={onAction}
              className="bg-green-500 hover:bg-green-600 text-white"
            >
              <Sparkles className="h-4 w-4 mr-2" />
              {actionLabel}
            </Button>
          )}
          {onDismiss && (
            <Button
              variant="outline"
              onClick={onDismiss}
              className="border-green-300 text-green-700 hover:bg-green-50"
            >
              닫기
            </Button>
          )}
        </div>
      </div>
    )
  }

  if (variant === 'detailed') {
    return (
      <div className={cn('p-4 bg-green-50 rounded-lg border border-green-200', className)}>
        <div className="flex items-start gap-3">
          <div className="flex-shrink-0">
            <div className={cn(
              'flex items-center justify-center w-8 h-8 bg-green-500 rounded-full transition-all duration-300',
              showCheckmark ? 'scale-100 opacity-100' : 'scale-0 opacity-0'
            )}>
              <CheckCircle className="h-5 w-5 text-white" />
            </div>
          </div>
          
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-2">
              <Zap className="h-4 w-4 text-green-500" />
              <h4 className={cn('font-medium text-green-900', sizeClasses[size])}>
                {message}
              </h4>
            </div>
            
            {details && (
              <p className="text-sm text-green-700 mb-3">
                {details}
              </p>
            )}
            
            <div className="flex flex-wrap gap-2">
              {onAction && (
                <Button
                  size="sm"
                  onClick={onAction}
                  className="bg-green-500 hover:bg-green-600 text-white"
                >
                  {actionLabel}
                </Button>
              )}
              {onDismiss && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={onDismiss}
                  className="text-green-600 hover:text-green-700"
                >
                  닫기
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>
    )
  }

  // default variant
  return (
    <div className={cn(
      'p-4 rounded-lg border border-green-200 bg-green-50 transition-all duration-300',
      isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2',
      className
    )}>
      <div className="flex items-center gap-3">
        <div className={cn(
          'flex items-center justify-center w-6 h-6 bg-green-500 rounded-full transition-all duration-300',
          showCheckmark ? 'scale-100 opacity-100' : 'scale-0 opacity-0'
        )}>
          <CheckCircle className="h-4 w-4 text-white" />
        </div>
        
        <div className="flex-1 min-w-0">
          <h4 className={cn('font-medium text-green-900', sizeClasses[size])}>
            {message}
          </h4>
          {details && (
            <p className="text-sm text-green-700 mt-1">
              {details}
            </p>
          )}
        </div>
        
        {onDismiss && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onDismiss}
            className="text-green-600 hover:text-green-700"
          >
            <Check className="h-4 w-4" />
          </Button>
        )}
      </div>
    </div>
  )
}

// 성공 토스트 컴포넌트 (자동 사라짐)
export function SuccessToast({ 
  message, 
  duration = 3000,
  onDismiss 
}: { 
  message: string
  duration?: number
  onDismiss?: () => void 
}) {
  useEffect(() => {
    if (duration > 0) {
      const timer = setTimeout(() => {
        onDismiss?.()
      }, duration)
      
      return () => clearTimeout(timer)
    }
  }, [duration, onDismiss])

  return (
    <div className="fixed top-4 right-4 z-50 animate-in slide-in-from-right-5 duration-300">
      <SuccessDisplay
        message={message}
        variant="minimal"
        onDismiss={onDismiss}
        showAnimation={true}
        className="bg-white shadow-lg border border-green-200"
      />
    </div>
  )
}
