// __tests__/ai/error-display.test.tsx
// AI 에러 표시 컴포넌트 테스트
// 에러 표시, 재시도 버튼, 수동 편집 옵션 등의 기능을 테스트
// 관련 파일: components/ai/error-display.tsx, components/ai/retry-button.tsx

import React from 'react'
import { render, screen, fireEvent } from '@testing-library/react'
import { ErrorDisplay, ErrorHelp } from '@/components/ai/error-display'
import { RetryButton, RetryStatus } from '@/components/ai/retry-button'
import { AIError, AIErrorType } from '@/lib/ai/errors'

// Mock next/navigation
jest.mock('next/navigation', () => ({
  useRouter: () => ({
    push: jest.fn(),
    replace: jest.fn(),
    prefetch: jest.fn(),
  }),
  useSearchParams: () => ({
    get: jest.fn(),
  }),
}))

describe('ErrorDisplay', () => {
  const mockOnRetry = jest.fn()
  const mockOnDismiss = jest.fn()
  const mockOnManualEdit = jest.fn()

  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe('with AIError', () => {
    it('should display AIError with user message', () => {
      const error = new AIError(
        AIErrorType.NETWORK_ERROR,
        'Network connection failed',
        undefined,
        undefined,
        true,
        '네트워크 연결에 문제가 있습니다.'
      )

      render(
        <ErrorDisplay
          error={error}
          onRetry={mockOnRetry}
          onDismiss={mockOnDismiss}
        />
      )

      expect(screen.getByText('네트워크 연결에 문제가 있습니다.')).toBeInTheDocument()
      expect(screen.getByText('다시 시도')).toBeInTheDocument()
    })

    it('should show retry button for retryable errors', () => {
      const error = new AIError(AIErrorType.TIMEOUT, 'Request timeout')
      
      render(
        <ErrorDisplay
          error={error}
          onRetry={mockOnRetry}
        />
      )

      const retryButton = screen.getByText('다시 시도')
      expect(retryButton).toBeInTheDocument()
      expect(retryButton).not.toBeDisabled()
    })

    it('should hide retry button for non-retryable errors', () => {
      const error = new AIError(AIErrorType.API_KEY_INVALID, 'Invalid API key')
      
      render(
        <ErrorDisplay
          error={error}
          onRetry={mockOnRetry}
        />
      )

      expect(screen.queryByText('다시 시도')).not.toBeInTheDocument()
    })

    it('should show manual edit button when enabled', () => {
      const error = new AIError(AIErrorType.EMPTY_RESPONSE, 'Empty response')
      
      render(
        <ErrorDisplay
          error={error}
          onRetry={mockOnRetry}
          onManualEdit={mockOnManualEdit}
          showManualEdit={true}
        />
      )

      expect(screen.getByText('수동 편집')).toBeInTheDocument()
    })

    it('should call onRetry when retry button is clicked', () => {
      const error = new AIError(AIErrorType.NETWORK_ERROR, 'Network error')
      
      render(
        <ErrorDisplay
          error={error}
          onRetry={mockOnRetry}
        />
      )

      fireEvent.click(screen.getByText('다시 시도'))
      expect(mockOnRetry).toHaveBeenCalledTimes(1)
    })

    it('should call onManualEdit when manual edit button is clicked', () => {
      const error = new AIError(AIErrorType.EMPTY_RESPONSE, 'Empty response')
      
      render(
        <ErrorDisplay
          error={error}
          onManualEdit={mockOnManualEdit}
          showManualEdit={true}
        />
      )

      fireEvent.click(screen.getByText('수동 편집'))
      expect(mockOnManualEdit).toHaveBeenCalledTimes(1)
    })

    it('should call onDismiss when dismiss button is clicked', () => {
      const error = new AIError(AIErrorType.UNKNOWN, 'Unknown error')
      
      render(
        <ErrorDisplay
          error={error}
          onDismiss={mockOnDismiss}
        />
      )

      fireEvent.click(screen.getByText('닫기'))
      expect(mockOnDismiss).toHaveBeenCalledTimes(1)
    })
  })

  describe('with legacy error format', () => {
    it('should display legacy error format', () => {
      const error = {
        type: 'network_error',
        message: 'Network connection failed',
        details: 'Connection timeout after 30 seconds'
      }

      render(
        <ErrorDisplay
          error={error}
          onRetry={mockOnRetry}
        />
      )

      expect(screen.getByText('Network connection failed')).toBeInTheDocument()
      expect(screen.getByText('Connection timeout after 30 seconds')).toBeInTheDocument()
    })
  })

  describe('variants', () => {
    it('should render minimal variant', () => {
      const error = new AIError(AIErrorType.TIMEOUT, 'Request timeout')
      
      render(
        <ErrorDisplay
          error={error}
          variant="minimal"
          onRetry={mockOnRetry}
        />
      )

      expect(screen.getByText('요청 시간이 초과되었습니다. 다시 시도해주세요.')).toBeInTheDocument()
      expect(screen.getByRole('button')).toBeInTheDocument()
    })

    it('should render detailed variant', () => {
      const error = new AIError(
        AIErrorType.NETWORK_ERROR,
        'Network connection failed',
        new Error('ECONNREFUSED'),
        500
      )
      
      render(
        <ErrorDisplay
          error={error}
          variant="detailed"
          onRetry={mockOnRetry}
        />
      )

      expect(screen.getByText('네트워크 연결에 문제가 있습니다. 인터넷 연결을 확인해주세요.')).toBeInTheDocument()
      expect(screen.getByText('기술적 세부사항: Network connection failed')).toBeInTheDocument()
    })
  })

  describe('sizes', () => {
    it('should apply correct size classes', () => {
      const error = new AIError(AIErrorType.UNKNOWN, 'Unknown error')
      
      const { rerender } = render(
        <ErrorDisplay
          error={error}
          size="sm"
        />
      )

      // Test different sizes
      rerender(
        <ErrorDisplay
          error={error}
          size="md"
        />
      )

      rerender(
        <ErrorDisplay
          error={error}
          size="lg"
        />
      )

      expect(screen.getByText('알 수 없는 오류가 발생했습니다. 잠시 후 다시 시도해주세요.')).toBeInTheDocument()
    })
  })
})

describe('ErrorHelp', () => {
  it('should display help message for API key error', () => {
    render(<ErrorHelp errorType={AIErrorType.API_KEY_INVALID} />)
    
    expect(screen.getByText(/API 키에 문제가 있습니다/)).toBeInTheDocument()
  })

  it('should display help message for network error', () => {
    render(<ErrorHelp errorType={AIErrorType.NETWORK_ERROR} />)
    
    expect(screen.getByText(/네트워크 연결에 문제가 있습니다/)).toBeInTheDocument()
  })

  it('should display help message for token limit error', () => {
    render(<ErrorHelp errorType={AIErrorType.TOKEN_LIMIT_EXCEEDED} />)
    
    expect(screen.getByText(/내용이 너무 깁니다/)).toBeInTheDocument()
  })

  it('should display help message for unknown error', () => {
    render(<ErrorHelp errorType="unknown" />)
    
    expect(screen.getByText(/알 수 없는 오류가 발생했습니다/)).toBeInTheDocument()
  })
})

describe('RetryButton', () => {
  const mockOnRetry = jest.fn()

  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('should render retry button with default text', () => {
    render(<RetryButton onRetry={mockOnRetry} />)
    
    expect(screen.getByText('다시 시도')).toBeInTheDocument()
  })

  it('should render retry button with custom text', () => {
    render(
      <RetryButton onRetry={mockOnRetry}>
        재시도하기
      </RetryButton>
    )
    
    expect(screen.getByText('재시도하기')).toBeInTheDocument()
  })

  it('should show loading state when retrying', () => {
    render(<RetryButton onRetry={mockOnRetry} isRetrying={true} />)
    
    expect(screen.getByText('재시도 중...')).toBeInTheDocument()
    expect(screen.getByRole('button')).toBeDisabled()
  })

  it('should be disabled when disabled prop is true', () => {
    render(<RetryButton onRetry={mockOnRetry} disabled={true} />)
    
    expect(screen.getByRole('button')).toBeDisabled()
  })

  it('should be disabled for non-retryable errors', () => {
    const error = new AIError(AIErrorType.API_KEY_INVALID, 'Invalid API key')
    
    render(<RetryButton onRetry={mockOnRetry} error={error} />)
    
    expect(screen.getByRole('button')).toBeDisabled()
  })

  it('should call onRetry when clicked', () => {
    render(<RetryButton onRetry={mockOnRetry} />)
    
    fireEvent.click(screen.getByRole('button'))
    expect(mockOnRetry).toHaveBeenCalledTimes(1)
  })

  it('should not call onRetry when disabled', () => {
    render(<RetryButton onRetry={mockOnRetry} disabled={true} />)
    
    fireEvent.click(screen.getByRole('button'))
    expect(mockOnRetry).not.toHaveBeenCalled()
  })
})

describe('RetryStatus', () => {
  it('should show retryable status for retryable errors', () => {
    const error = new AIError(AIErrorType.NETWORK_ERROR, 'Network error')
    
    render(<RetryStatus error={error} />)
    
    expect(screen.getByText('재시도 가능')).toBeInTheDocument()
  })

  it('should show non-retryable status for non-retryable errors', () => {
    const error = new AIError(AIErrorType.API_KEY_INVALID, 'Invalid API key')
    
    render(<RetryStatus error={error} />)
    
    expect(screen.getByText('재시도 불가')).toBeInTheDocument()
  })

  it('should not render anything for null error', () => {
    const { container } = render(<RetryStatus error={null} />)
    
    expect(container.firstChild).toBeNull()
  })
})