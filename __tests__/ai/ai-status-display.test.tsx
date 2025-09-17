// __tests__/ai/ai-status-display.test.tsx
// AI 상태 디스플레이 통합 테스트
// 모든 AI 상태(로딩, 성공, 에러)를 통합적으로 테스트
// 관련 파일: components/ai/ai-status-display.tsx

import { render, screen, fireEvent } from '@testing-library/react'
import { AIStatusDisplay, AIStatusIcon, AIStatusBadge } from '@/components/ai/ai-status-display'

describe('AIStatusDisplay', () => {
  it('should not render when status is idle', () => {
    const { container } = render(<AIStatusDisplay status="idle" />)
    
    expect(container.firstChild).toBeNull()
  })

  it('should render loading state', () => {
    render(<AIStatusDisplay status="loading" />)
    
    expect(screen.getByText('AI가 처리 중입니다...')).toBeInTheDocument()
    expect(screen.getByRole('progressbar')).toBeInTheDocument()
  })

  it('should render success state', () => {
    render(<AIStatusDisplay status="success" />)
    
    expect(screen.getByText('AI 처리가 완료되었습니다!')).toBeInTheDocument()
  })

  it('should render error state', () => {
    const error = {
      type: 'api_error' as const,
      message: 'Test error',
      details: 'Test details'
    }
    
    render(<AIStatusDisplay status="error" error={error} />)
    
    expect(screen.getByText('Test error')).toBeInTheDocument()
    expect(screen.getByText('Test details')).toBeInTheDocument()
  })

  it('should pass props to loading indicator', () => {
    render(
      <AIStatusDisplay 
        status="loading" 
        progress={50}
        message="Custom loading message"
        size="lg"
        variant="detailed"
      />
    )
    
    expect(screen.getByText('Custom loading message')).toBeInTheDocument()
    expect(screen.getByText('50%')).toBeInTheDocument()
  })

  it('should pass props to success display', () => {
    const onAction = jest.fn()
    const onDismiss = jest.fn()
    
    render(
      <AIStatusDisplay 
        status="success" 
        message="Custom success message"
        onAction={onAction}
        onDismiss={onDismiss}
        actionLabel="Custom action"
        size="lg"
        variant="celebration"
      />
    )
    
    expect(screen.getByText(/Custom success message/)).toBeInTheDocument()
    expect(screen.getByText('Custom action')).toBeInTheDocument()
    expect(screen.getByText('닫기')).toBeInTheDocument()
  })

  it('should pass props to error display', () => {
    const error = {
      type: 'timeout' as const,
      message: 'Timeout error',
      details: 'Timeout details'
    }
    const onRetry = jest.fn()
    const onDismiss = jest.fn()
    
    render(
      <AIStatusDisplay 
        status="error" 
        error={error}
        onRetry={onRetry}
        onDismiss={onDismiss}
        size="lg"
        variant="detailed"
      />
    )
    
    expect(screen.getByText('Timeout error')).toBeInTheDocument()
    expect(screen.getByText('Timeout details')).toBeInTheDocument()
    expect(screen.getByText('다시 시도')).toBeInTheDocument()
    expect(screen.getByText('닫기')).toBeInTheDocument()
  })
})

describe('AIStatusIcon', () => {
  it('should render loading icon', () => {
    render(<AIStatusIcon status="loading" />)
    
    const icon = screen.getByTestId('loading-icon')
    expect(icon).toHaveClass('animate-spin')
  })

  it('should render success icon', () => {
    render(<AIStatusIcon status="success" />)
    
    const icon = screen.getByTestId('success-icon')
    const svg = icon.querySelector('svg')
    expect(svg).toHaveClass('text-white')
  })

  it('should render error icon', () => {
    render(<AIStatusIcon status="error" />)
    
    const icon = screen.getByTestId('error-icon')
    const svg = icon.querySelector('svg')
    expect(svg).toHaveClass('text-white')
  })

  it('should render different sizes', () => {
    const { rerender } = render(<AIStatusIcon status="success" size="sm" />)
    expect(screen.getByTestId('success-icon')).toHaveClass('h-4 w-4')
    
    rerender(<AIStatusIcon status="success" size="md" />)
    expect(screen.getByTestId('success-icon')).toHaveClass('h-5 w-5')
    
    rerender(<AIStatusIcon status="success" size="lg" />)
    expect(screen.getByTestId('success-icon')).toHaveClass('h-6 w-6')
  })

  it('should return null for idle status', () => {
    const { container } = render(<AIStatusIcon status="idle" />)
    
    expect(container.firstChild).toBeNull()
  })
})

describe('AIStatusBadge', () => {
  it('should render idle badge', () => {
    render(<AIStatusBadge status="idle" />)
    
    expect(screen.getByText('대기')).toBeInTheDocument()
    const badge = screen.getByText('대기').closest('span')
    expect(badge?.parentElement).toHaveClass('bg-gray-100')
  })

  it('should render loading badge', () => {
    render(<AIStatusBadge status="loading" />)
    
    expect(screen.getByText('처리중')).toBeInTheDocument()
    const badge = screen.getByText('처리중').closest('span')
    expect(badge?.parentElement).toHaveClass('bg-blue-100')
  })

  it('should render success badge', () => {
    render(<AIStatusBadge status="success" />)
    
    expect(screen.getByText('완료')).toBeInTheDocument()
    const badge = screen.getByText('완료').closest('span')
    expect(badge?.parentElement).toHaveClass('bg-green-100')
  })

  it('should render error badge', () => {
    render(<AIStatusBadge status="error" />)
    
    expect(screen.getByText('오류')).toBeInTheDocument()
    const badge = screen.getByText('오류').closest('span')
    expect(badge?.parentElement).toHaveClass('bg-red-100')
  })

  it('should apply custom className', () => {
    render(<AIStatusBadge status="success" className="custom-class" />)
    
    const badge = screen.getByText('완료').closest('span')
    expect(badge?.parentElement).toHaveClass('custom-class')
  })
})
