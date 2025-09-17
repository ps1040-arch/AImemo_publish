// __tests__/notes/regenerate-confirmation-dialog.test.tsx
// 재생성 확인 다이얼로그 컴포넌트 단위 테스트
// RegenerateConfirmationDialog 컴포넌트의 기능과 상호작용 테스트
// 관련 파일: components/notes/regenerate-confirmation-dialog.tsx

import { describe, test, expect, jest, beforeEach } from '@jest/globals'
import { render, screen, fireEvent } from '@testing-library/react'
import { RegenerateConfirmationDialog } from '@/components/notes/regenerate-confirmation-dialog'

describe('RegenerateConfirmationDialog', () => {
  const mockOnClose = jest.fn()
  const mockOnConfirm = jest.fn()

  beforeEach(() => {
    jest.clearAllMocks()
  })

  test('should render summary confirmation dialog', () => {
    render(
      <RegenerateConfirmationDialog
        isOpen={true}
        onClose={mockOnClose}
        onConfirm={mockOnConfirm}
        type="summary"
      />
    )

    expect(screen.getByText('요약 재생성 확인')).toBeInTheDocument()
    expect(screen.getByText('기존 요약을(를) 삭제하고 새로운 요약을(를) 생성합니다.')).toBeInTheDocument()
    expect(screen.getByText('요약 재생성')).toBeInTheDocument()
    expect(screen.getByText('취소')).toBeInTheDocument()
  })

  test('should render tags confirmation dialog', () => {
    render(
      <RegenerateConfirmationDialog
        isOpen={true}
        onClose={mockOnClose}
        onConfirm={mockOnConfirm}
        type="tags"
      />
    )

    expect(screen.getByText('태그 재생성 확인')).toBeInTheDocument()
    expect(screen.getByText('기존 태그을(를) 삭제하고 새로운 태그을(를) 생성합니다.')).toBeInTheDocument()
    expect(screen.getByText('태그 재생성')).toBeInTheDocument()
    expect(screen.getByText('취소')).toBeInTheDocument()
  })

  test('should call onConfirm when confirm button is clicked', () => {
    render(
      <RegenerateConfirmationDialog
        isOpen={true}
        onClose={mockOnClose}
        onConfirm={mockOnConfirm}
        type="summary"
      />
    )

    const confirmButton = screen.getByText('요약 재생성')
    fireEvent.click(confirmButton)

    expect(mockOnConfirm).toHaveBeenCalledTimes(1)
  })

  test('should call onClose when cancel button is clicked', () => {
    render(
      <RegenerateConfirmationDialog
        isOpen={true}
        onClose={mockOnClose}
        onConfirm={mockOnConfirm}
        type="summary"
      />
    )

    const cancelButton = screen.getByText('취소')
    fireEvent.click(cancelButton)

    expect(mockOnClose).toHaveBeenCalledTimes(1)
  })

  test('should show loading state when isLoading is true', () => {
    render(
      <RegenerateConfirmationDialog
        isOpen={true}
        onClose={mockOnClose}
        onConfirm={mockOnConfirm}
        type="summary"
        isLoading={true}
      />
    )

    expect(screen.getByText('재생성 중...')).toBeInTheDocument()
    expect(screen.getByText('취소')).toBeInTheDocument()
  })

  test('should disable buttons when isLoading is true', () => {
    render(
      <RegenerateConfirmationDialog
        isOpen={true}
        onClose={mockOnClose}
        onConfirm={mockOnConfirm}
        type="summary"
        isLoading={true}
      />
    )

    const confirmButton = screen.getByText('재생성 중...')
    const cancelButton = screen.getByText('취소')

    expect(confirmButton).toBeDisabled()
    expect(cancelButton).toBeDisabled()
  })

  test('should show warning message', () => {
    render(
      <RegenerateConfirmationDialog
        isOpen={true}
        onClose={mockOnClose}
        onConfirm={mockOnConfirm}
        type="summary"
      />
    )

    expect(screen.getByText('이 작업은 되돌릴 수 없습니다.')).toBeInTheDocument()
    expect(screen.getByText('재생성 시 주의사항:')).toBeInTheDocument()
  })

  test('should show correct warning details for summary', () => {
    render(
      <RegenerateConfirmationDialog
        isOpen={true}
        onClose={mockOnClose}
        onConfirm={mockOnConfirm}
        type="summary"
      />
    )

    expect(screen.getByText('• 기존 요약이(가) 완전히 삭제됩니다')).toBeInTheDocument()
    expect(screen.getByText('• 새로운 요약이(가) AI에 의해 생성됩니다')).toBeInTheDocument()
  })

  test('should show correct warning details for tags', () => {
    render(
      <RegenerateConfirmationDialog
        isOpen={true}
        onClose={mockOnClose}
        onConfirm={mockOnConfirm}
        type="tags"
      />
    )

    expect(screen.getByText('• 기존 태그이(가) 완전히 삭제됩니다')).toBeInTheDocument()
    expect(screen.getByText('• 새로운 태그이(가) AI에 의해 생성됩니다')).toBeInTheDocument()
  })

  test('should not render when isOpen is false', () => {
    render(
      <RegenerateConfirmationDialog
        isOpen={false}
        onClose={mockOnClose}
        onConfirm={mockOnConfirm}
        type="summary"
      />
    )

    expect(screen.queryByText('요약 재생성 확인')).not.toBeInTheDocument()
  })
})
