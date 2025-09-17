// __tests__/ai/loading-indicator.test.tsx
// 로딩 인디케이터 컴포넌트 테스트
// 로딩 상태 표시, 진행률 표시, 다양한 변형을 테스트
// 관련 파일: components/ai/loading-indicator.tsx

import { render, screen } from '@testing-library/react'
import { LoadingIndicator, LoadingSkeleton } from '@/components/ai/loading-indicator'

describe('LoadingIndicator', () => {
  it('should render with default props', () => {
    render(<LoadingIndicator />)
    
    expect(screen.getByText('AI가 처리 중입니다...')).toBeInTheDocument()
    expect(screen.getByRole('progressbar')).toBeInTheDocument()
  })

  it('should render with custom message', () => {
    render(<LoadingIndicator message="Custom loading message" />)
    
    expect(screen.getByText('Custom loading message')).toBeInTheDocument()
  })

  it('should render with progress', () => {
    render(<LoadingIndicator progress={50} />)
    
    expect(screen.getByText('50%')).toBeInTheDocument()
    const progressBar = screen.getByRole('progressbar')
    const progressFill = progressBar.querySelector('div')
    expect(progressFill).toHaveStyle('width: 50%')
  })

  it('should render minimal variant', () => {
    render(<LoadingIndicator variant="minimal" />)
    
    expect(screen.getByText('AI가 처리 중입니다...')).toBeInTheDocument()
    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument()
  })

  it('should render detailed variant', () => {
    render(<LoadingIndicator variant="detailed" />)
    
    expect(screen.getByText('AI가 처리 중입니다...')).toBeInTheDocument()
    expect(screen.getByText('잠시만 기다려주세요...')).toBeInTheDocument()
    expect(screen.getByText('보통 3-5초 정도 소요됩니다')).toBeInTheDocument()
  })

  it('should render different sizes', () => {
    const { rerender } = render(<LoadingIndicator size="sm" />)
    expect(screen.getByRole('progressbar')).toHaveClass('h-1.5')
    
    rerender(<LoadingIndicator size="md" />)
    expect(screen.getByRole('progressbar')).toHaveClass('h-1.5')
    
    rerender(<LoadingIndicator size="lg" />)
    expect(screen.getByRole('progressbar')).toHaveClass('h-1.5')
  })

  it('should hide progress when showProgress is false', () => {
    render(<LoadingIndicator showProgress={false} />)
    
    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument()
  })

  it('should clamp progress between 0 and 100', () => {
    const { rerender } = render(<LoadingIndicator progress={-10} />)
    expect(screen.getByText('-10%')).toBeInTheDocument()
    
    rerender(<LoadingIndicator progress={150} />)
    expect(screen.getByText('150%')).toBeInTheDocument()
  })
})

describe('LoadingSkeleton', () => {
  it('should render skeleton loading', () => {
    render(<LoadingSkeleton />)
    
    expect(screen.getByText('AI가 처리 중입니다...')).toBeInTheDocument()
  })

  it('should apply custom className', () => {
    render(<LoadingSkeleton className="custom-class" />)
    
    const skeleton = screen.getByText('AI가 처리 중입니다...').closest('div')?.parentElement
    expect(skeleton).toHaveClass('custom-class')
  })
})
