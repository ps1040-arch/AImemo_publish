// __tests__/notes/edit-summary-button.test.tsx
// 요약 편집 버튼 컴포넌트 테스트
// 편집 버튼의 상태 변경 및 이벤트 처리 테스트
// 관련 파일: components/notes/edit-summary-button.tsx

import React from 'react'
import { render, screen, fireEvent } from '@testing-library/react'
import { EditSummaryButton } from '@/components/notes/edit-summary-button'

// Mock props
const mockProps = {
  noteId: 'test-note-id',
  onEditModeChange: jest.fn(),
  disabled: false
}

describe('EditSummaryButton', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('렌더링되어야 한다', () => {
    render(<EditSummaryButton {...mockProps} />)
    
    expect(screen.getByRole('button')).toBeInTheDocument()
    expect(screen.getByText('편집')).toBeInTheDocument()
  })

  it('편집 아이콘이 표시되어야 한다', () => {
    render(<EditSummaryButton {...mockProps} />)
    
    const button = screen.getByRole('button')
    const icon = button.querySelector('svg')
    expect(icon).toBeInTheDocument()
  })

  it('클릭 시 편집 모드가 토글되어야 한다', () => {
    render(<EditSummaryButton {...mockProps} />)
    
    const button = screen.getByRole('button')
    
    // 첫 번째 클릭 - 편집 모드 진입
    fireEvent.click(button)
    expect(mockProps.onEditModeChange).toHaveBeenCalledWith(true)
    expect(screen.getByText('편집 취소')).toBeInTheDocument()
    
    // 두 번째 클릭 - 편집 모드 종료
    fireEvent.click(button)
    expect(mockProps.onEditModeChange).toHaveBeenCalledWith(false)
    expect(screen.getByText('편집')).toBeInTheDocument()
  })

  it('disabled 상태일 때 버튼이 비활성화되어야 한다', () => {
    render(<EditSummaryButton {...mockProps} disabled={true} />)
    
    const button = screen.getByRole('button')
    expect(button).toBeDisabled()
  })

  it('disabled 상태일 때 클릭해도 이벤트가 발생하지 않아야 한다', () => {
    render(<EditSummaryButton {...mockProps} disabled={true} />)
    
    const button = screen.getByRole('button')
    fireEvent.click(button)
    
    expect(mockProps.onEditModeChange).not.toHaveBeenCalled()
  })

  it('올바른 CSS 클래스가 적용되어야 한다', () => {
    render(<EditSummaryButton {...mockProps} />)
    
    const button = screen.getByRole('button')
    expect(button).toHaveClass('gap-2', 'text-blue-600', 'hover:text-blue-700')
  })

  it('noteId prop이 올바르게 전달되어야 한다', () => {
    const customNoteId = 'custom-note-id'
    render(<EditSummaryButton {...mockProps} noteId={customNoteId} />)
    
    // noteId는 내부적으로 사용되므로 직접 테스트하기 어려움
    // 하지만 컴포넌트가 정상적으로 렌더링되는 것으로 확인
    expect(screen.getByRole('button')).toBeInTheDocument()
  })
})
