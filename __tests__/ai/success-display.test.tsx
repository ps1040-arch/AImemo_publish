// __tests__/ai/success-display.test.tsx
// 성공 디스플레이 컴포넌트 테스트
// 성공 상태 표시, 애니메이션, 다양한 변형을 테스트
// 관련 파일: components/ai/success-display.tsx

import { render, screen, fireEvent, waitFor, act } from '@testing-library/react'
import { SuccessDisplay, SuccessToast } from '@/components/ai/success-display'

// Mock timers for animation testing
jest.useFakeTimers()

describe('SuccessDisplay', () => {
  beforeEach(() => {
    jest.clearAllTimers()
  })

  afterEach(() => {
    jest.runOnlyPendingTimers()
  })

  it('should render with default props', () => {
    render(<SuccessDisplay />)
    
    expect(screen.getByText('AI 처리가 완료되었습니다!')).toBeInTheDocument()
  })

  it('should render with custom message', () => {
    render(<SuccessDisplay message="Custom success message" />)
    
    expect(screen.getByText('Custom success message')).toBeInTheDocument()
  })

  it('should render with details', () => {
    render(<SuccessDisplay details="Success details" />)
    
    expect(screen.getByText('Success details')).toBeInTheDocument()
  })

  it('should render minimal variant', () => {
    render(<SuccessDisplay variant="minimal" />)
    
    expect(screen.getByText('AI 처리가 완료되었습니다!')).toBeInTheDocument()
  })

  it('should render detailed variant', () => {
    render(<SuccessDisplay variant="detailed" />)
    
    expect(screen.getByText('AI 처리가 완료되었습니다!')).toBeInTheDocument()
  })

  it('should render celebration variant', () => {
    render(<SuccessDisplay variant="celebration" />)
    
    expect(screen.getByText('🎉 AI 처리가 완료되었습니다!')).toBeInTheDocument()
  })

  it('should call onDismiss when dismiss button is clicked', () => {
    const onDismiss = jest.fn()
    render(<SuccessDisplay onDismiss={onDismiss} variant="celebration" />)
    
    const dismissButton = screen.getByText('닫기')
    fireEvent.click(dismissButton)
    
    expect(onDismiss).toHaveBeenCalledTimes(1)
  })

  it('should call onAction when action button is clicked', () => {
    const onAction = jest.fn()
    render(<SuccessDisplay onAction={onAction} actionLabel="확인" variant="celebration" />)
    
    const actionButton = screen.getByText('확인')
    fireEvent.click(actionButton)
    
    expect(onAction).toHaveBeenCalledTimes(1)
  })

  it('should render different sizes', () => {
    const { rerender } = render(<SuccessDisplay size="sm" />)
    expect(screen.getByText('AI 처리가 완료되었습니다!')).toHaveClass('text-sm')
    
    rerender(<SuccessDisplay size="md" />)
    expect(screen.getByText('AI 처리가 완료되었습니다!')).toHaveClass('text-base')
    
    rerender(<SuccessDisplay size="lg" />)
    expect(screen.getByText('AI 처리가 완료되었습니다!')).toHaveClass('text-lg')
  })

  it('should show animation when showAnimation is true', async () => {
    render(<SuccessDisplay showAnimation={true} />)
    
    // Check that the main container has the animation classes
    const container = screen.getByText('AI 처리가 완료되었습니다!').closest('div')?.parentElement?.parentElement
    expect(container).toHaveClass('opacity-0')
    
    // Advance timers to trigger animation
    act(() => {
      jest.advanceTimersByTime(200)
    })
    
    await waitFor(() => {
      expect(container).toHaveClass('opacity-100')
    })
  })

  it('should not show animation when showAnimation is false', () => {
    render(<SuccessDisplay showAnimation={false} />)
    
    const container = screen.getByText('AI 처리가 완료되었습니다!').closest('div')?.parentElement?.parentElement
    expect(container).toHaveClass('opacity-100')
  })

  it('should not render action button when onAction is not provided', () => {
    render(<SuccessDisplay />)
    
    expect(screen.queryByText('확인')).not.toBeInTheDocument()
  })

  it('should not render dismiss button when onDismiss is not provided', () => {
    render(<SuccessDisplay />)
    
    expect(screen.queryByText('닫기')).not.toBeInTheDocument()
  })
})

describe('SuccessToast', () => {
  beforeEach(() => {
    jest.clearAllTimers()
  })

  afterEach(() => {
    jest.runOnlyPendingTimers()
  })

  it('should render toast with message', () => {
    render(<SuccessToast message="Toast message" />)
    
    expect(screen.getByText('Toast message')).toBeInTheDocument()
  })

  it('should auto dismiss after duration', () => {
    const onDismiss = jest.fn()
    render(<SuccessToast message="Toast message" duration={1000} onDismiss={onDismiss} />)
    
    act(() => {
      jest.advanceTimersByTime(1000)
    })
    
    expect(onDismiss).toHaveBeenCalledTimes(1)
  })

  it('should not auto dismiss when duration is 0', () => {
    const onDismiss = jest.fn()
    render(<SuccessToast message="Toast message" duration={0} onDismiss={onDismiss} />)
    
    act(() => {
      jest.advanceTimersByTime(1000)
    })
    
    expect(onDismiss).not.toHaveBeenCalled()
  })
})
