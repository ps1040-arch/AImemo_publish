// components/ai/error-guidance.tsx
// AI 에러별 맞춤형 안내 및 해결 방법을 제공하는 컴포넌트
// 사용자에게 에러 상황에 대한 구체적인 해결 방법을 제시
// 관련 파일: lib/ai/errors.ts, components/ui/alert.tsx

'use client'

import { AlertCircle, Wifi, FileText, Clock, Key, Database, Shield, Edit3, RefreshCw } from 'lucide-react'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { AIError, AIErrorType } from '@/lib/ai/errors'
import { cn } from '@/lib/utils'

interface ErrorGuidanceProps {
  error: AIError | { type: string; message: string }
  onRetry?: () => void
  onManualEdit?: () => void
  onDismiss?: () => void
  showActions?: boolean
  className?: string
}

export function ErrorGuidance({
  error,
  onRetry,
  onManualEdit,
  onDismiss,
  showActions = true,
  className
}: ErrorGuidanceProps) {
  const isAIError = error instanceof AIError
  const errorType = isAIError ? error.type : error.type

  const getGuidance = (type: string) => {
    const guidanceMap = {
      // API 관련 에러
      [AIErrorType.API_KEY_INVALID]: {
        icon: Key,
        title: 'API 키 문제',
        description: 'API 키에 문제가 있습니다.',
        solutions: [
          '관리자에게 문의하여 API 키 상태를 확인해주세요.',
          '잠시 후 다시 시도해보세요.'
        ],
        actions: ['dismiss']
      },
      [AIErrorType.QUOTA_EXCEEDED]: {
        icon: AlertCircle,
        title: 'API 사용량 초과',
        description: 'API 사용량이 초과되었습니다.',
        solutions: [
          '잠시 후 다시 시도해주세요.',
          '내용을 더 짧게 작성해보세요.'
        ],
        actions: ['retry', 'manual']
      },
      [AIErrorType.RATE_LIMIT_EXCEEDED]: {
        icon: Clock,
        title: '요청 제한 초과',
        description: '요청이 너무 많습니다.',
        solutions: [
          '잠시 후 다시 시도해주세요.',
          '연속으로 요청하지 마세요.'
        ],
        actions: ['retry', 'manual']
      },
      [AIErrorType.INVALID_REQUEST]: {
        icon: AlertCircle,
        title: '잘못된 요청',
        description: '요청 형식에 문제가 있습니다.',
        solutions: [
          '페이지를 새로고침해주세요.',
          '내용을 다시 작성해보세요.'
        ],
        actions: ['retry', 'manual']
      },
      
      // 네트워크 관련 에러
      [AIErrorType.NETWORK_ERROR]: {
        icon: Wifi,
        title: '네트워크 연결 문제',
        description: '네트워크 연결에 문제가 있습니다.',
        solutions: [
          '인터넷 연결을 확인해주세요.',
          'Wi-Fi 연결을 다시 시도해주세요.',
          '잠시 후 다시 시도해주세요.'
        ],
        actions: ['retry', 'manual']
      },
      [AIErrorType.TIMEOUT]: {
        icon: Clock,
        title: '요청 시간 초과',
        description: '요청 시간이 초과되었습니다.',
        solutions: [
          '네트워크 연결을 확인해주세요.',
          '내용을 더 짧게 작성해보세요.',
          '잠시 후 다시 시도해주세요.'
        ],
        actions: ['retry', 'manual']
      },
      [AIErrorType.CONNECTION_LOST]: {
        icon: Wifi,
        title: '연결 끊김',
        description: '서버와의 연결이 끊어졌습니다.',
        solutions: [
          '인터넷 연결을 확인해주세요.',
          '페이지를 새로고침해주세요.',
          '잠시 후 다시 시도해주세요.'
        ],
        actions: ['retry', 'manual']
      },
      
      // 토큰 관련 에러
      [AIErrorType.TOKEN_LIMIT_EXCEEDED]: {
        icon: FileText,
        title: '내용이 너무 깁니다',
        description: '입력한 내용이 AI 처리 한도를 초과했습니다.',
        solutions: [
          '노트 내용을 더 짧게 작성해주세요.',
          '불필요한 내용을 제거해주세요.',
          '여러 개의 짧은 노트로 나누어 작성해주세요.'
        ],
        actions: ['manual']
      },
      [AIErrorType.CONTENT_TOO_LONG]: {
        icon: FileText,
        title: '내용이 너무 깁니다',
        description: '입력한 내용이 너무 깁니다.',
        solutions: [
          '노트 내용을 더 짧게 작성해주세요.',
          '불필요한 내용을 제거해주세요.',
          '여러 개의 짧은 노트로 나누어 작성해주세요.'
        ],
        actions: ['manual']
      },
      
      // 응답 관련 에러
      [AIErrorType.EMPTY_RESPONSE]: {
        icon: AlertCircle,
        title: 'AI 응답 없음',
        description: 'AI가 응답을 생성하지 못했습니다.',
        solutions: [
          '내용을 다시 확인해주세요.',
          '잠시 후 다시 시도해주세요.',
          '수동으로 요약이나 태그를 작성해주세요.'
        ],
        actions: ['retry', 'manual']
      },
      [AIErrorType.INVALID_RESPONSE_FORMAT]: {
        icon: AlertCircle,
        title: '응답 형식 오류',
        description: 'AI 응답 형식에 문제가 있습니다.',
        solutions: [
          '잠시 후 다시 시도해주세요.',
          '내용을 수정해보세요.',
          '수동으로 요약이나 태그를 작성해주세요.'
        ],
        actions: ['retry', 'manual']
      },
      [AIErrorType.CONTENT_FILTERED]: {
        icon: Shield,
        title: '내용 필터링됨',
        description: '내용이 AI 필터에 의해 차단되었습니다.',
        solutions: [
          '내용을 수정해주세요.',
          '다른 표현으로 작성해보세요.',
          '수동으로 요약이나 태그를 작성해주세요.'
        ],
        actions: ['manual']
      },
      
      // 시스템 관련 에러
      [AIErrorType.DATABASE_ERROR]: {
        icon: Database,
        title: '데이터베이스 오류',
        description: '데이터베이스에 문제가 발생했습니다.',
        solutions: [
          '잠시 후 다시 시도해주세요.',
          '페이지를 새로고침해주세요.',
          '문제가 지속되면 관리자에게 문의해주세요.'
        ],
        actions: ['retry', 'manual']
      },
      [AIErrorType.VALIDATION_ERROR]: {
        icon: AlertCircle,
        title: '입력 데이터 오류',
        description: '입력한 데이터에 문제가 있습니다.',
        solutions: [
          '내용을 확인해주세요.',
          '특수문자나 이모지를 제거해보세요.',
          '다시 작성해주세요.'
        ],
        actions: ['manual']
      },
      [AIErrorType.UNKNOWN]: {
        icon: AlertCircle,
        title: '알 수 없는 오류',
        description: '예상치 못한 오류가 발생했습니다.',
        solutions: [
          '페이지를 새로고침해주세요.',
          '잠시 후 다시 시도해주세요.',
          '문제가 지속되면 관리자에게 문의해주세요.'
        ],
        actions: ['retry', 'manual']
      }
    }

    return guidanceMap[type as keyof typeof guidanceMap] || guidanceMap[AIErrorType.UNKNOWN]
  }

  const guidance = getGuidance(errorType)
  const Icon = guidance.icon

  return (
    <Alert className={cn('border-l-4 border-orange-200 bg-orange-50', className)}>
      <Icon className="h-5 w-5 text-orange-600" />
      <AlertDescription className="space-y-3">
        <div>
          <h4 className="font-medium text-orange-900 mb-1">
            {guidance.title}
          </h4>
          <p className="text-sm text-orange-800 mb-2">
            {guidance.description}
          </p>
          
          <div className="space-y-1">
            <p className="text-xs font-medium text-orange-700">해결 방법:</p>
            <ul className="text-xs text-orange-700 space-y-1">
              {guidance.solutions.map((solution, index) => (
                <li key={index} className="flex items-start gap-2">
                  <span className="text-orange-500 mt-0.5">•</span>
                  <span>{solution}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
        
        {showActions && guidance.actions.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {guidance.actions.includes('retry') && onRetry && (
              <Button
                variant="outline"
                size="sm"
                onClick={onRetry}
                className="flex items-center gap-2 text-orange-700 border-orange-300 hover:bg-orange-100"
              >
                <RefreshCw className="h-4 w-4" />
                다시 시도
              </Button>
            )}
            {guidance.actions.includes('manual') && onManualEdit && (
              <Button
                variant="outline"
                size="sm"
                onClick={onManualEdit}
                className="flex items-center gap-2 text-orange-700 border-orange-300 hover:bg-orange-100"
              >
                <Edit3 className="h-4 w-4" />
                수동 편집
              </Button>
            )}
            {guidance.actions.includes('dismiss') && onDismiss && (
              <Button
                variant="ghost"
                size="sm"
                onClick={onDismiss}
                className="text-orange-600 hover:bg-orange-100"
              >
                닫기
              </Button>
            )}
          </div>
        )}
      </AlertDescription>
    </Alert>
  )
}
