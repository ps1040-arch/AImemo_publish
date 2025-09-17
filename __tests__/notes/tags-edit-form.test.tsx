// __tests__/notes/tags-edit-form.test.tsx
// 태그 편집 폼 컴포넌트 테스트
// 편집 폼의 유효성 검사 및 이벤트 처리 테스트
// 관련 파일: components/notes/tags-edit-form.tsx

import React from 'react'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { TagsEditForm } from '@/components/notes/tags-edit-form'
import { editTags } from '@/lib/notes/tag-actions'

// Mock the server action
jest.mock('@/lib/notes/tag-actions', () => ({
  editTags: jest.fn()
}))

const mockEditTags = editTags as jest.MockedFunction<typeof editTags>

// Mock props
const mockProps = {
  noteId: 'test-note-id',
  initialTags: ['태그1', '태그2', '태그3'],
  onTagsEdited: jest.fn(),
  onCancel: jest.fn(),
  onError: jest.fn()
}

describe('TagsEditForm', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('렌더링되어야 한다', () => {
    render(<TagsEditForm {...mockProps} />)
    
    expect(screen.getByText('태그 편집')).toBeInTheDocument()
    expect(screen.getByPlaceholderText('새 태그 입력...')).toBeInTheDocument()
    expect(screen.getByText('추가')).toBeInTheDocument()
    expect(screen.getByText('저장')).toBeInTheDocument()
    expect(screen.getByText('취소')).toBeInTheDocument()
  })

  it('초기 태그가 표시되어야 한다', () => {
    render(<TagsEditForm {...mockProps} />)
    
    expect(screen.getByText('태그1')).toBeInTheDocument()
    expect(screen.getByText('태그2')).toBeInTheDocument()
    expect(screen.getByText('태그3')).toBeInTheDocument()
  })

  it('새 태그를 추가할 수 있어야 한다', () => {
    render(<TagsEditForm {...mockProps} />)
    
    const input = screen.getByPlaceholderText('새 태그 입력...')
    const addButton = screen.getByText('추가')
    
    fireEvent.change(input, { target: { value: '새태그' } })
    fireEvent.click(addButton)
    
    expect(screen.getByText('새태그')).toBeInTheDocument()
    expect(input).toHaveValue('')
  })

  it('Enter 키로 새 태그를 추가할 수 있어야 한다', () => {
    render(<TagsEditForm {...mockProps} />)
    
    const input = screen.getByPlaceholderText('새 태그 입력...')
    
    fireEvent.change(input, { target: { value: '새태그' } })
    fireEvent.keyDown(input, { key: 'Enter', code: 'Enter' })
    
    expect(screen.getByText('새태그')).toBeInTheDocument()
    expect(input).toHaveValue('')
  })

  it('태그를 삭제할 수 있어야 한다', () => {
    render(<TagsEditForm {...mockProps} />)
    
    const deleteButtons = screen.getAllByRole('button', { name: '' })
    const firstDeleteButton = deleteButtons.find(button => 
      button.closest('[class*="bg-blue-100"]')?.textContent?.includes('태그1')
    )
    
    if (firstDeleteButton) {
      fireEvent.click(firstDeleteButton)
      expect(screen.queryByText('태그1')).not.toBeInTheDocument()
    }
  })

  it('중복 태그 추가를 방지해야 한다', () => {
    render(<TagsEditForm {...mockProps} />)
    
    const input = screen.getByPlaceholderText('새 태그 입력...')
    const addButton = screen.getByText('추가')
    
    fireEvent.change(input, { target: { value: '태그1' } })
    fireEvent.click(addButton)
    
    expect(screen.getByText('이미 존재하는 태그입니다.')).toBeInTheDocument()
  })

  it('유효성 검사가 작동해야 한다 - 최대 태그 수', () => {
    render(<TagsEditForm {...mockProps} />)
    
    const input = screen.getByPlaceholderText('새 태그 입력...')
    const addButton = screen.getByText('추가')
    
    // 4개 태그 추가 (총 7개가 되어 최대 6개 초과)
    for (let i = 4; i <= 7; i++) {
      fireEvent.change(input, { target: { value: `태그${i}` } })
      fireEvent.click(addButton)
    }
    
    expect(screen.getByText('태그는 최대 6개까지만 가능합니다.')).toBeInTheDocument()
  })

  it('유효성 검사가 작동해야 한다 - 태그 길이', () => {
    render(<TagsEditForm {...mockProps} />)
    
    const input = screen.getByPlaceholderText('새 태그 입력...')
    const addButton = screen.getByText('추가')
    
    // 21자 태그 추가 (최대 20자 초과)
    const longTag = 'a'.repeat(21)
    fireEvent.change(input, { target: { value: longTag } })
    fireEvent.click(addButton)
    
    expect(screen.getByText('각 태그는 20자 이하여야 합니다.')).toBeInTheDocument()
  })

  it('유효성 검사가 작동해야 한다 - 태그 형식', () => {
    render(<TagsEditForm {...mockProps} />)
    
    const input = screen.getByPlaceholderText('새 태그 입력...')
    const addButton = screen.getByText('추가')
    
    // 특수문자 포함 태그 추가
    fireEvent.change(input, { target: { value: '태그@#$' } })
    fireEvent.click(addButton)
    
    expect(screen.getByText('태그는 한글, 영문, 숫자, 공백, 하이픈, 언더스코어만 사용할 수 있습니다.')).toBeInTheDocument()
  })

  it('유효한 태그로 저장이 성공해야 한다', async () => {
    mockEditTags.mockResolvedValue({
      success: true,
      tags: ['새태그1', '새태그2', '새태그3']
    })

    render(<TagsEditForm {...mockProps} />)
    
    const saveButton = screen.getByText('저장')
    fireEvent.click(saveButton)
    
    await waitFor(() => {
      expect(mockEditTags).toHaveBeenCalledWith('test-note-id', ['태그1', '태그2', '태그3'])
      expect(mockProps.onTagsEdited).toHaveBeenCalledWith(['태그1', '태그2', '태그3'])
    })
  })

  it('저장 실패 시 에러가 표시되어야 한다', async () => {
    mockEditTags.mockResolvedValue({
      success: false,
      error: '저장 실패'
    })

    render(<TagsEditForm {...mockProps} />)
    
    const saveButton = screen.getByText('저장')
    fireEvent.click(saveButton)
    
    await waitFor(() => {
      expect(mockProps.onError).toHaveBeenCalledWith('저장 실패')
    })
  })

  it('취소 버튼이 작동해야 한다', () => {
    render(<TagsEditForm {...mockProps} />)
    
    const cancelButton = screen.getByText('취소')
    fireEvent.click(cancelButton)
    
    expect(mockProps.onCancel).toHaveBeenCalled()
  })

  it('저장 중일 때 버튼이 비활성화되어야 한다', async () => {
    mockEditTags.mockImplementation(() => new Promise(resolve => setTimeout(resolve, 100)))

    render(<TagsEditForm {...mockProps} />)
    
    const saveButton = screen.getByText('저장')
    fireEvent.click(saveButton)
    
    expect(saveButton).toBeDisabled()
    expect(screen.getByText('저장 중...')).toBeInTheDocument()
  })

  it('빈 태그 입력 시 추가 버튼이 비활성화되어야 한다', () => {
    render(<TagsEditForm {...mockProps} />)
    
    const input = screen.getByPlaceholderText('새 태그 입력...')
    const addButton = screen.getByText('추가')
    
    fireEvent.change(input, { target: { value: '   ' } })
    
    expect(addButton).toBeDisabled()
  })
})
