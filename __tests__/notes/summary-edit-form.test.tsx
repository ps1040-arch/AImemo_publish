// __tests__/notes/summary-edit-form.test.tsx
// 요약 편집 폼 컴포넌트 테스트
// 편집 폼의 유효성 검사 및 이벤트 처리 테스트
// 관련 파일: components/notes/summary-edit-form.tsx

import React from 'react'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { SummaryEditForm } from '@/components/notes/summary-edit-form'
import { editSummary } from '@/lib/notes/summary-actions'

// Mock the server action
jest.mock('@/lib/notes/summary-actions', () => ({
  editSummary: jest.fn()
}))

const mockEditSummary = editSummary as jest.MockedFunction<typeof editSummary>

// Mock props
const mockProps = {
  noteId: 'test-note-id',
  initialSummary: ['첫 번째 요약', '두 번째 요약', '세 번째 요약'],
  onSummaryEdited: jest.fn(),
  onCancel: jest.fn(),
  onError: jest.fn()
}

describe('SummaryEditForm', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('렌더링되어야 한다', () => {
    render(<SummaryEditForm {...mockProps} />)
    
    expect(screen.getByLabelText('요약 편집')).toBeInTheDocument()
    expect(screen.getByRole('textbox')).toBeInTheDocument()
    expect(screen.getByText('저장')).toBeInTheDocument()
    expect(screen.getByText('취소')).toBeInTheDocument()
  })

  it('초기 요약이 텍스트 에리어에 표시되어야 한다', () => {
    render(<SummaryEditForm {...mockProps} />)
    
    const textarea = screen.getByRole('textbox')
    expect(textarea).toHaveValue('첫 번째 요약\n두 번째 요약\n세 번째 요약')
  })

  it('텍스트 입력이 가능해야 한다', () => {
    render(<SummaryEditForm {...mockProps} />)
    
    const textarea = screen.getByRole('textbox')
    fireEvent.change(textarea, { target: { value: '새로운 요약' } })
    
    expect(textarea).toHaveValue('새로운 요약')
  })

  it('유효성 검사가 작동해야 한다 - 최소 항목 수', async () => {
    render(<SummaryEditForm {...mockProps} />)
    
    const textarea = screen.getByRole('textbox')
    const saveButton = screen.getByText('저장')
    
    // 2개 항목으로 변경 (최소 3개 미만)
    fireEvent.change(textarea, { target: { value: '항목 1\n항목 2' } })
    fireEvent.click(saveButton)
    
    await waitFor(() => {
      expect(screen.getByText('요약은 최소 3개 이상의 항목이 필요합니다.')).toBeInTheDocument()
    })
    
    expect(mockEditSummary).not.toHaveBeenCalled()
  })

  it('유효성 검사가 작동해야 한다 - 최대 항목 수', async () => {
    render(<SummaryEditForm {...mockProps} />)
    
    const textarea = screen.getByRole('textbox')
    const saveButton = screen.getByText('저장')
    
    // 11개 항목으로 변경 (최대 10개 초과)
    const manyItems = Array.from({ length: 11 }, (_, i) => `항목 ${i + 1}`).join('\n')
    fireEvent.change(textarea, { target: { value: manyItems } })
    fireEvent.click(saveButton)
    
    await waitFor(() => {
      expect(screen.getByText('요약은 최대 10개 항목까지만 가능합니다.')).toBeInTheDocument()
    })
    
    expect(mockEditSummary).not.toHaveBeenCalled()
  })

  it('유효성 검사가 작동해야 한다 - 항목 길이', async () => {
    render(<SummaryEditForm {...mockProps} />)
    
    const textarea = screen.getByRole('textbox')
    const saveButton = screen.getByText('저장')
    
    // 201자 항목으로 변경 (최대 200자 초과)
    const longItem = 'a'.repeat(201)
    fireEvent.change(textarea, { target: { value: `항목 1\n항목 2\n${longItem}` } })
    fireEvent.click(saveButton)
    
    await waitFor(() => {
      expect(screen.getByText('각 요약 항목은 200자 이하여야 합니다.')).toBeInTheDocument()
    })
    
    expect(mockEditSummary).not.toHaveBeenCalled()
  })

  it('유효한 요약으로 저장이 성공해야 한다', async () => {
    mockEditSummary.mockResolvedValue({
      success: true,
      summary: ['새 요약 1', '새 요약 2', '새 요약 3']
    })

    render(<SummaryEditForm {...mockProps} />)
    
    const textarea = screen.getByRole('textbox')
    const saveButton = screen.getByText('저장')
    
    fireEvent.change(textarea, { target: { value: '새 요약 1\n새 요약 2\n새 요약 3' } })
    fireEvent.click(saveButton)
    
    await waitFor(() => {
      expect(mockEditSummary).toHaveBeenCalledWith('test-note-id', ['새 요약 1', '새 요약 2', '새 요약 3'])
      expect(mockProps.onSummaryEdited).toHaveBeenCalledWith(['새 요약 1', '새 요약 2', '새 요약 3'])
    })
  })

  it('저장 실패 시 에러가 표시되어야 한다', async () => {
    mockEditSummary.mockResolvedValue({
      success: false,
      error: '저장 실패'
    })

    render(<SummaryEditForm {...mockProps} />)
    
    const textarea = screen.getByRole('textbox')
    const saveButton = screen.getByText('저장')
    
    fireEvent.change(textarea, { target: { value: '새 요약 1\n새 요약 2\n새 요약 3' } })
    fireEvent.click(saveButton)
    
    await waitFor(() => {
      expect(mockProps.onError).toHaveBeenCalledWith('저장 실패')
    })
  })

  it('취소 버튼이 작동해야 한다', () => {
    render(<SummaryEditForm {...mockProps} />)
    
    const cancelButton = screen.getByText('취소')
    fireEvent.click(cancelButton)
    
    expect(mockProps.onCancel).toHaveBeenCalled()
  })

  it('저장 중일 때 버튼이 비활성화되어야 한다', async () => {
    mockEditSummary.mockImplementation(() => new Promise(resolve => setTimeout(resolve, 100)))

    render(<SummaryEditForm {...mockProps} />)
    
    const textarea = screen.getByRole('textbox')
    const saveButton = screen.getByText('저장')
    
    fireEvent.change(textarea, { target: { value: '새 요약 1\n새 요약 2\n새 요약 3' } })
    fireEvent.click(saveButton)
    
    expect(saveButton).toBeDisabled()
    expect(screen.getByText('저장 중...')).toBeInTheDocument()
  })

  it('빈 텍스트일 때 저장 버튼이 비활성화되어야 한다', () => {
    render(<SummaryEditForm {...mockProps} />)
    
    const textarea = screen.getByRole('textbox')
    const saveButton = screen.getByText('저장')
    
    fireEvent.change(textarea, { target: { value: '' } })
    
    expect(saveButton).toBeDisabled()
  })
})
