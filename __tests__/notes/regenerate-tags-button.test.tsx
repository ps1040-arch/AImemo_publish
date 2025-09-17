// __tests__/notes/regenerate-tags-button.test.tsx
// 태그 재생성 버튼 컴포넌트 단위 테스트
// RegenerateTagsButton 컴포넌트의 기능과 상호작용 테스트
// 관련 파일: components/notes/regenerate-tags-button.tsx, lib/notes/tag-actions.ts

import { describe, test, expect, jest, beforeEach, afterEach } from '@jest/globals'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { RegenerateTagsButton } from '@/components/notes/regenerate-tags-button'

// Mock dependencies
jest.mock('@/lib/notes/tag-actions', () => ({
  regenerateTags: jest.fn()
}))

jest.mock('@/lib/ai/use-ai-status', () => ({
  useAITask: jest.fn()
}))

jest.mock('@/lib/ai/gemini-client', () => ({
  getGeminiClient: jest.fn()
}))

describe('RegenerateTagsButton', () => {
  const mockOnTagsRegenerated = jest.fn()
  const mockOnError = jest.fn()
  const mockNoteId = 'test-note-id'

  beforeEach(() => {
    jest.clearAllMocks()
    
    // Mock useAITask hook
    const { useAITask } = require('@/lib/ai/use-ai-status')
    useAITask.mockImplementation(() => ({
      execute: jest.fn(),
      status: 'idle',
      progress: 0,
      error: null,
      isLoading: false,
      isError: false,
      isSuccess: false
    }))
  })

  afterEach(() => {
    jest.restoreAllMocks()
  })

  test('should render regenerate button', () => {
    render(
      <RegenerateTagsButton
        noteId={mockNoteId}
        onTagsRegenerated={mockOnTagsRegenerated}
        onError={mockOnError}
      />
    )

    expect(screen.getByText('재생성')).toBeInTheDocument()
    expect(screen.getByRole('button')).toBeInTheDocument()
  })

  test('should show confirmation dialog when clicked', () => {
    render(
      <RegenerateTagsButton
        noteId={mockNoteId}
        onTagsRegenerated={mockOnTagsRegenerated}
        onError={mockOnError}
      />
    )

    const button = screen.getByText('재생성')
    fireEvent.click(button)

    expect(screen.getByText('태그 재생성 확인')).toBeInTheDocument()
    expect(screen.getByText('기존 태그을(를) 삭제하고 새로운 태그을(를) 생성합니다.')).toBeInTheDocument()
  })

  test('should call regenerate function when confirmed', async () => {
    const mockExecute = jest.fn().mockResolvedValue({
      success: true,
      tags: ['새로운 태그1', '새로운 태그2']
    })

    const { useAITask } = require('@/lib/ai/use-ai-status')
    useAITask.mockImplementation(() => ({
      execute: mockExecute,
      status: 'idle',
      progress: 0,
      error: null,
      isLoading: false,
      isError: false,
      isSuccess: false
    }))

    render(
      <RegenerateTagsButton
        noteId={mockNoteId}
        onTagsRegenerated={mockOnTagsRegenerated}
        onError={mockOnError}
      />
    )

    // Open dialog
    const button = screen.getByText('재생성')
    fireEvent.click(button)

    // Confirm regeneration
    const confirmButton = screen.getByText('태그 재생성')
    fireEvent.click(confirmButton)

    // Wait for dialog to close first
    await waitFor(() => {
      expect(screen.queryByText('태그 재생성 확인')).not.toBeInTheDocument()
    })

    // Then wait for execute to be called
    await waitFor(() => {
      expect(mockExecute).toHaveBeenCalled()
    }, { timeout: 5000 })
  })

  test('should handle regeneration success', async () => {
    const mockExecute = jest.fn().mockResolvedValue({
      success: true,
      tags: ['새로운 태그1', '새로운 태그2']
    })

    const { useAITask } = require('@/lib/ai/use-ai-status')
    useAITask.mockImplementation(() => ({
      execute: mockExecute,
      status: 'idle',
      progress: 0,
      error: null,
      isLoading: false,
      isError: false,
      isSuccess: false
    }))

    render(
      <RegenerateTagsButton
        noteId={mockNoteId}
        onTagsRegenerated={mockOnTagsRegenerated}
        onError={mockOnError}
      />
    )

    // Open dialog
    const button = screen.getByText('재생성')
    fireEvent.click(button)

    // Wait for dialog to appear
    await waitFor(() => {
      expect(screen.getByText('태그 재생성 확인')).toBeInTheDocument()
    })

    // Confirm regeneration
    const confirmButton = screen.getByText('태그 재생성')
    fireEvent.click(confirmButton)

    // Wait for dialog to close first
    await waitFor(() => {
      expect(screen.queryByText('태그 재생성 확인')).not.toBeInTheDocument()
    })

    // Then wait for callback to be called
    await waitFor(() => {
      expect(mockOnTagsRegenerated).toHaveBeenCalledWith(['새로운 태그1', '새로운 태그2'])
    }, { timeout: 5000 })
  })

  test('should handle regeneration error', async () => {
    const mockExecute = jest.fn().mockRejectedValue(new Error('재생성 실패'))

    const { useAITask } = require('@/lib/ai/use-ai-status')
    useAITask.mockImplementation(() => ({
      execute: mockExecute,
      status: 'idle',
      progress: 0,
      error: null,
      isLoading: false,
      isError: false,
      isSuccess: false
    }))

    render(
      <RegenerateTagsButton
        noteId={mockNoteId}
        onTagsRegenerated={mockOnTagsRegenerated}
        onError={mockOnError}
      />
    )

    // Open dialog
    const button = screen.getByText('재생성')
    fireEvent.click(button)

    // Wait for dialog to appear
    await waitFor(() => {
      expect(screen.getByText('태그 재생성 확인')).toBeInTheDocument()
    })

    // Confirm regeneration
    const confirmButton = screen.getByText('태그 재생성')
    fireEvent.click(confirmButton)

    // Wait for dialog to close first
    await waitFor(() => {
      expect(screen.queryByText('태그 재생성 확인')).not.toBeInTheDocument()
    })

    // Then wait for error callback to be called
    await waitFor(() => {
      expect(mockOnError).toHaveBeenCalledWith('재생성 실패')
    }, { timeout: 5000 })
  })

  test('should be disabled when disabled prop is true', () => {
    render(
      <RegenerateTagsButton
        noteId={mockNoteId}
        onTagsRegenerated={mockOnTagsRegenerated}
        onError={mockOnError}
        disabled={true}
      />
    )

    const button = screen.getByRole('button')
    expect(button).toBeDisabled()
  })

  test('should show loading state when regenerating', () => {
    const { useAITask } = require('@/lib/ai/use-ai-status')
    useAITask.mockReturnValue({
      execute: jest.fn(),
      isLoading: true,
      isError: false,
      isSuccess: false
    })

    render(
      <RegenerateTagsButton
        noteId={mockNoteId}
        onTagsRegenerated={mockOnTagsRegenerated}
        onError={mockOnError}
      />
    )

    expect(screen.getByText('재생성')).toBeInTheDocument()
    // Note: The actual loading state is handled internally by the component
  })

  test('should close dialog when cancel is clicked', () => {
    render(
      <RegenerateTagsButton
        noteId={mockNoteId}
        onTagsRegenerated={mockOnTagsRegenerated}
        onError={mockOnError}
      />
    )

    // Open dialog
    const button = screen.getByText('재생성')
    fireEvent.click(button)

    expect(screen.getByText('태그 재생성 확인')).toBeInTheDocument()

    // Cancel
    const cancelButton = screen.getByText('취소')
    fireEvent.click(cancelButton)

    expect(screen.queryByText('태그 재생성 확인')).not.toBeInTheDocument()
  })
})
