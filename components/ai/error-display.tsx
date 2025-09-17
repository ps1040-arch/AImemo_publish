// components/ai/error-display.tsx
// AI 처리 실패 시 에러 상태를 표시하는 컴포넌트
// 에러 메시지, 재시도 버튼, 에러 타입별 아이콘을 포함한 에러 디스플레이
// 관련 파일: lib/ai/status-manager.ts, lib/ai/errors.ts, components/ui/button.tsx, components/ui/alert.tsx

'use client'

import { AlertTriangle, RefreshCw, Wifi, Clock, FileText, AlertCircle, Key, Database, Shield, Edit3 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { cn } from '@/lib/utils'
import { AIError, AIErrorType, getErrorUserMessage, isRetryableError } from '@/lib/ai/errors'

interface ErrorDisplayProps {
  error: AIError | {
    type: 'api_error' | 'timeout' | 'token_limit' | 'network_error' | 'unknown'
    message: string
    details?: string
  }
  onRetry?: () => void
  onDismiss?: () => void
  onManualEdit?: () => void
  size?: 'sm' | 'md' | 'lg'
  variant?: 'default' | 'minimal' | 'detailed'
  className?: string
  showManualEdit?: boolean
}

// Helper function to safely get technical details
function getTechnicalDetails(error: AIError | { type: string; message: string; details?: string }): string {
  if (error instanceof AIError) {
    return error.originalError ? String(error.message || '알 수 없는 오류') : ''
  }
  return error.details || ''
}

export function ErrorDisplay({
  error,
  onRetry,
  onDismiss,
  onManualEdit,
  size = 'md',
  variant = 'default',
  className,
  showManualEdit = false
}: ErrorDisplayProps) {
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

  // AIError 타입인지 확인
  const isAIError = error instanceof AIError
  const errorType = isAIError ? error.type : error.type
  const userMessage = isAIError ? getErrorUserMessage(error) : error.message
  const canRetry = isAIError ? isRetryableError(error) : true
  const technicalDetails = getTechnicalDetails(error)

  const getErrorIcon = (type: string) => {
    const icons = {
      // API 관련 에러
      [AIErrorType.API_KEY_INVALID]: Key,
      [AIErrorType.QUOTA_EXCEEDED]: AlertTriangle,
      [AIErrorType.RATE_LIMIT_EXCEEDED]: Clock,
      [AIErrorType.INVALID_REQUEST]: AlertCircle,
      
      // 네트워크 관련 에러
      [AIErrorType.NETWORK_ERROR]: Wifi,
      [AIErrorType.TIMEOUT]: Clock,
      [AIErrorType.CONNECTION_LOST]: Wifi,
      
      // 토큰 관련 에러
      [AIErrorType.TOKEN_LIMIT_EXCEEDED]: FileText,
      [AIErrorType.CONTENT_TOO_LONG]: FileText,
      
      // 응답 관련 에러
      [AIErrorType.EMPTY_RESPONSE]: AlertCircle,
      [AIErrorType.INVALID_RESPONSE_FORMAT]: AlertCircle,
      [AIErrorType.CONTENT_FILTERED]: Shield,
      
      // 시스템 관련 에러
      [AIErrorType.DATABASE_ERROR]: Database,
      [AIErrorType.VALIDATION_ERROR]: AlertCircle,
      [AIErrorType.UNKNOWN]: AlertCircle,
      
      // 기존 호환성
      api_error: AlertTriangle,
      timeout: Clock,
      token_limit: FileText,
      network_error: Wifi,
      unknown: AlertCircle
    }
    return icons[type as keyof typeof icons] || AlertCircle
  }

  const getErrorColor = (type: string) => {
    const colors = {
      // API 관련 에러
      [AIErrorType.API_KEY_INVALID]: 'text-red-500',
      [AIErrorType.QUOTA_EXCEEDED]: 'text-red-500',
      [AIErrorType.RATE_LIMIT_EXCEEDED]: 'text-orange-500',
      [AIErrorType.INVALID_REQUEST]: 'text-red-500',
      
      // 네트워크 관련 에러
      [AIErrorType.NETWORK_ERROR]: 'text-blue-500',
      [AIErrorType.TIMEOUT]: 'text-orange-500',
      [AIErrorType.CONNECTION_LOST]: 'text-blue-500',
      
      // 토큰 관련 에러
      [AIErrorType.TOKEN_LIMIT_EXCEEDED]: 'text-yellow-500',
      [AIErrorType.CONTENT_TOO_LONG]: 'text-yellow-500',
      
      // 응답 관련 에러
      [AIErrorType.EMPTY_RESPONSE]: 'text-orange-500',
      [AIErrorType.INVALID_RESPONSE_FORMAT]: 'text-orange-500',
      [AIErrorType.CONTENT_FILTERED]: 'text-purple-500',
      
      // 시스템 관련 에러
      [AIErrorType.DATABASE_ERROR]: 'text-red-500',
      [AIErrorType.VALIDATION_ERROR]: 'text-yellow-500',
      [AIErrorType.UNKNOWN]: 'text-gray-500',
      
      // 기존 호환성
      api_error: 'text-red-500',
      timeout: 'text-orange-500',
      token_limit: 'text-yellow-500',
      network_error: 'text-blue-500',
      unknown: 'text-gray-500'
    }
    return colors[type as keyof typeof colors] || 'text-gray-500'
  }

  const getErrorBgColor = (type: string) => {
    const colors = {
      // API 관련 에러
      [AIErrorType.API_KEY_INVALID]: 'bg-red-50 border-red-200',
      [AIErrorType.QUOTA_EXCEEDED]: 'bg-red-50 border-red-200',
      [AIErrorType.RATE_LIMIT_EXCEEDED]: 'bg-orange-50 border-orange-200',
      [AIErrorType.INVALID_REQUEST]: 'bg-red-50 border-red-200',
      
      // 네트워크 관련 에러
      [AIErrorType.NETWORK_ERROR]: 'bg-blue-50 border-blue-200',
      [AIErrorType.TIMEOUT]: 'bg-orange-50 border-orange-200',
      [AIErrorType.CONNECTION_LOST]: 'bg-blue-50 border-blue-200',
      
      // 토큰 관련 에러
      [AIErrorType.TOKEN_LIMIT_EXCEEDED]: 'bg-yellow-50 border-yellow-200',
      [AIErrorType.CONTENT_TOO_LONG]: 'bg-yellow-50 border-yellow-200',
      
      // 응답 관련 에러
      [AIErrorType.EMPTY_RESPONSE]: 'bg-orange-50 border-orange-200',
      [AIErrorType.INVALID_RESPONSE_FORMAT]: 'bg-orange-50 border-orange-200',
      [AIErrorType.CONTENT_FILTERED]: 'bg-purple-50 border-purple-200',
      
      // 시스템 관련 에러
      [AIErrorType.DATABASE_ERROR]: 'bg-red-50 border-red-200',
      [AIErrorType.VALIDATION_ERROR]: 'bg-yellow-50 border-yellow-200',
      [AIErrorType.UNKNOWN]: 'bg-gray-50 border-gray-200',
      
      // 기존 호환성
      api_error: 'bg-red-50 border-red-200',
      timeout: 'bg-orange-50 border-orange-200',
      token_limit: 'bg-yellow-50 border-yellow-200',
      network_error: 'bg-blue-50 border-blue-200',
      unknown: 'bg-gray-50 border-gray-200'
    }
    return colors[type as keyof typeof colors] || 'bg-gray-50 border-gray-200'
  }

  const ErrorIcon = getErrorIcon(errorType)
  const errorColor = getErrorColor(errorType)
  const errorBgColor = getErrorBgColor(errorType)

  if (variant === 'minimal') {
    return (
      <div className={cn('flex items-center gap-2', errorColor, className)}>
        <ErrorIcon className={cn(iconSizeClasses[size], errorColor)} />
        <span className={cn(sizeClasses[size])}>
          {userMessage}
        </span>
        {onRetry && canRetry && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onRetry}
            className="h-auto p-1 hover:bg-gray-100"
          >
            <RefreshCw className="h-3 w-3" />
          </Button>
        )}
        {onManualEdit && showManualEdit && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onManualEdit}
            className="h-auto p-1 hover:bg-gray-100"
          >
            <Edit3 className="h-3 w-3" />
          </Button>
        )}
      </div>
    )
  }

  if (variant === 'detailed') {
    return (
      <Alert className={cn('border-l-4', errorBgColor, className)}>
        <ErrorIcon className={cn('h-5 w-5', errorColor)} />
        <AlertDescription className="space-y-3">
          <div>
            <h4 className="font-medium text-gray-900 mb-1">
              {userMessage}
            </h4>
            {technicalDetails && (
              <p className="text-sm text-gray-600">
                기술적 세부사항: {technicalDetails}
              </p>
            )}
            {!isAIError && error.details && (
              <p className="text-sm text-gray-600">
                {error.details}
              </p>
            )}
          </div>
          
          <div className="flex flex-col sm:flex-row gap-2">
            {onRetry && canRetry && (
              <Button
                variant="outline"
                size="sm"
                onClick={onRetry}
                className="flex items-center gap-2"
              >
                <RefreshCw className="h-4 w-4" />
                다시 시도
              </Button>
            )}
            {onManualEdit && showManualEdit && (
              <Button
                variant="outline"
                size="sm"
                onClick={onManualEdit}
                className="flex items-center gap-2"
              >
                <Edit3 className="h-4 w-4" />
                수동 편집
              </Button>
            )}
            {onDismiss && (
              <Button
                variant="ghost"
                size="sm"
                onClick={onDismiss}
                className="text-gray-600"
              >
                닫기
              </Button>
            )}
          </div>
        </AlertDescription>
      </Alert>
    )
  }

  // default variant
  return (
    <div className={cn('p-4 rounded-lg border', errorBgColor, className)}>
      <div className="flex items-start gap-3">
        <ErrorIcon className={cn('flex-shrink-0 mt-0.5', iconSizeClasses[size], errorColor)} />
        
        <div className="flex-1 min-w-0">
          <h4 className={cn('font-medium text-gray-900 mb-1', sizeClasses[size])}>
            {userMessage}
          </h4>
          
          {technicalDetails && (
            <p className="text-sm text-gray-600 mb-3">
              기술적 세부사항: {technicalDetails}
            </p>
          )}
          {!isAIError && error.details && (
            <p className="text-sm text-gray-600 mb-3">
              {error.details}
            </p>
          )}
          
          <div className="flex flex-wrap gap-2">
            {onRetry && canRetry && (
              <Button
                variant="outline"
                size="sm"
                onClick={onRetry}
                className="flex items-center gap-2"
              >
                <RefreshCw className="h-4 w-4" />
                다시 시도
              </Button>
            )}
            {onManualEdit && showManualEdit && (
              <Button
                variant="outline"
                size="sm"
                onClick={onManualEdit}
                className="flex items-center gap-2"
              >
                <Edit3 className="h-4 w-4" />
                수동 편집
              </Button>
            )}
            {onDismiss && (
              <Button
                variant="ghost"
                size="sm"
                onClick={onDismiss}
                className="text-gray-600"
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

// 에러 타입별 도움말 컴포넌트
export function ErrorHelp({ errorType }: { errorType: string }) {
  const helpMessages = {
    // API 관련 에러
    [AIErrorType.API_KEY_INVALID]: 'API 키에 문제가 있습니다. 관리자에게 문의해주세요.',
    [AIErrorType.QUOTA_EXCEEDED]: 'API 사용량이 초과되었습니다. 잠시 후 다시 시도해주세요.',
    [AIErrorType.RATE_LIMIT_EXCEEDED]: '요청이 너무 많습니다. 잠시 후 다시 시도해주세요.',
    [AIErrorType.INVALID_REQUEST]: '잘못된 요청입니다. 페이지를 새로고침해주세요.',
    
    // 네트워크 관련 에러
    [AIErrorType.NETWORK_ERROR]: '네트워크 연결에 문제가 있습니다. 인터넷 연결을 확인해주세요.',
    [AIErrorType.TIMEOUT]: '요청 시간이 초과되었습니다. 다시 시도해주세요.',
    [AIErrorType.CONNECTION_LOST]: '연결이 끊어졌습니다. 다시 시도해주세요.',
    
    // 토큰 관련 에러
    [AIErrorType.TOKEN_LIMIT_EXCEEDED]: '내용이 너무 깁니다. 노트를 더 짧게 작성해주세요.',
    [AIErrorType.CONTENT_TOO_LONG]: '내용이 너무 깁니다. 노트를 더 짧게 작성해주세요.',
    
    // 응답 관련 에러
    [AIErrorType.EMPTY_RESPONSE]: 'AI가 응답을 생성하지 못했습니다. 다시 시도해주세요.',
    [AIErrorType.INVALID_RESPONSE_FORMAT]: 'AI 응답 형식에 문제가 있습니다. 다시 시도해주세요.',
    [AIErrorType.CONTENT_FILTERED]: '내용이 필터링되었습니다. 다른 내용으로 시도해주세요.',
    
    // 시스템 관련 에러
    [AIErrorType.DATABASE_ERROR]: '데이터베이스 오류가 발생했습니다. 잠시 후 다시 시도해주세요.',
    [AIErrorType.VALIDATION_ERROR]: '입력 데이터에 문제가 있습니다. 내용을 확인해주세요.',
    [AIErrorType.UNKNOWN]: '알 수 없는 오류가 발생했습니다. 잠시 후 다시 시도해주세요.',
    
    // 기존 호환성
    api_error: 'AI 서비스에 일시적인 문제가 발생했습니다. 잠시 후 다시 시도해주세요.',
    timeout: '요청 시간이 초과되었습니다. 네트워크 연결을 확인하고 다시 시도해주세요.',
    token_limit: '입력 내용이 너무 깁니다. 내용을 줄여서 다시 시도해주세요.',
    network_error: '네트워크 연결을 확인해주세요. 인터넷 연결이 안정적인지 확인해주세요.',
    unknown: '알 수 없는 오류가 발생했습니다. 페이지를 새로고침하거나 잠시 후 다시 시도해주세요.'
  }

  return (
    <div className="mt-2 p-3 bg-gray-50 rounded-md">
      <p className="text-sm text-gray-600">
        💡 {helpMessages[errorType as keyof typeof helpMessages] || helpMessages.unknown}
      </p>
    </div>
  )
}
