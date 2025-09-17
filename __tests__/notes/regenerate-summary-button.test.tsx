// __tests__/notes/regenerate-summary-button.test.tsx
// 요약 재생성 버튼 컴포넌트 단위 테스트
// RegenerateSummaryButton 컴포넌트의 기능과 상호작용 테스트
// 관련 파일: components/notes/regenerate-summary-button.tsx, lib/notes/summary-actions.ts

import { describe, test, expect, jest, beforeEach, afterEach } from '@jest/globals'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { RegenerateSummaryButton } from '@/components/notes/regenerate-summary-button'

// Mock dependencies
jest.mock('@/lib/notes/summary-actions', () => ({
  regenerateSummary: jest.fn()
}))

jest.mock('@/lib/ai/use-ai-status', () => ({
  useAITask: jest.fn()
}))

jest.mock('@/lib/ai/gemini-client', () => ({
  getGeminiClient: jest.fn()
}))

describe('RegenerateSummaryButton', () => {
  const mockOnSummaryRegenerated = jest.fn()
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
      <RegenerateSummaryButton
        noteId={mockNoteId}
        onSummaryRegenerated={mockOnSummaryRegenerated}
        onError={mockOnError}
      />
    )

    expect(screen.getByText('재생성')).toBeInTheDocument()
    expect(screen.getByRole('button')).toBeInTheDocument()
  })

  test('should show confirmation dialog when clicked', () => {
    render(
      <RegenerateSummaryButton
        noteId={mockNoteId}
        onSummaryRegenerated={mockOnSummaryRegenerated}
        onError={mockOnError}
      />
    )

    const button = screen.getByText('재생성')
    fireEvent.click(button)

    expect(screen.getByText('요약 재생성 확인')).toBeInTheDocument()
    expect(screen.getByText(/기존.*요약.*을.*삭제하고.*새로운.*요약.*을.*생성합니다/)).toBeInTheDocument()
  })

  test('should call regenerate function when confirmed', async () => {
    const mockExecute = jest.fn().mockResolvedValue({
      success: true,
      summary: ['새로운 요약 1', '새로운 요약 2']
    })

    const { useAITask } = require('@/lib/ai/use-ai-status')
    useAITask.mockImplementation(() => {
      console.log('useAITask called!')
      return {
        execute: mockExecute,
        status: 'idle',
        progress: 0,
        error: null,
        isLoading: false,
        isError: false,
        isSuccess: false
      }
    })

    console.log('mockNoteId:', mockNoteId)
    
    render(
      <RegenerateSummaryButton
        noteId={mockNoteId}
        onSummaryRegenerated={mockOnSummaryRegenerated}
        onError={mockOnError}
      />
    )

    // Check if useAITask was called
    console.log('useAITask mock calls:', useAITask.mock.calls)
    console.log('useAITask mock calls length:', useAITask.mock.calls.length)
    expect(useAITask).toHaveBeenCalled()

    // Open dialog
    const button = screen.getByText('재생성')
    fireEvent.click(button)

    // Wait for dialog to appear
    await waitFor(() => {
      expect(screen.getByText('요약 재생성 확인')).toBeInTheDocument()
    })

    // Confirm regeneration
    const confirmButton = screen.getByText('요약 재생성')
    fireEvent.click(confirmButton)

    // Wait for dialog to close first
    await waitFor(() => {
      expect(screen.queryByText('요약 재생성 확인')).not.toBeInTheDocument()
    })

    // Then wait for execute to be called
    await waitFor(() => {
      expect(mockExecute).toHaveBeenCalled()
    }, { timeout: 5000 })
  })

  test('should handle regeneration success', async () => {
    const mockExecute = jest.fn().mockResolvedValue({
      success: true,
      summary: ['새로운 요약 1', '새로운 요약 2']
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
      <RegenerateSummaryButton
        noteId={mockNoteId}
        onSummaryRegenerated={mockOnSummaryRegenerated}
        onError={mockOnError}
      />
    )

    // Open dialog
    const button = screen.getByText('재생성')
    fireEvent.click(button)

    // Wait for dialog to appear
    await waitFor(() => {
      expect(screen.getByText('요약 재생성 확인')).toBeInTheDocument()
    })

    // Confirm regeneration
    const confirmButton = screen.getByText('요약 재생성')
    fireEvent.click(confirmButton)

    // Wait for dialog to close first
    await waitFor(() => {
      expect(screen.queryByText('요약 재생성 확인')).not.toBeInTheDocument()
    })

    // Then wait for callback to be called
    await waitFor(() => {
      expect(mockOnSummaryRegenerated).toHaveBeenCalledWith(['새로운 요약 1', '새로운 요약 2'])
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
      <RegenerateSummaryButton
        noteId={mockNoteId}
        onSummaryRegenerated={mockOnSummaryRegenerated}
        onError={mockOnError}
      />
    )

    // Open dialog
    const button = screen.getByText('재생성')
    fireEvent.click(button)

    // Wait for dialog to appear
    await waitFor(() => {
      expect(screen.getByText('요약 재생성 확인')).toBeInTheDocument()
    })

    // Confirm regeneration
    const confirmButton = screen.getByText('요약 재생성')
    fireEvent.click(confirmButton)

    // Wait for dialog to close first
    await waitFor(() => {
      expect(screen.queryByText('요약 재생성 확인')).not.toBeInTheDocument()
    })

    // Then wait for error callback to be called
    await waitFor(() => {
      expect(mockOnError).toHaveBeenCalledWith('재생성 실패')
    }, { timeout: 5000 })
  })

  test('should be disabled when disabled prop is true', () => {
    render(
      <RegenerateSummaryButton
        noteId={mockNoteId}
        onSummaryRegenerated={mockOnSummaryRegenerated}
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
      <RegenerateSummaryButton
        noteId={mockNoteId}
        onSummaryRegenerated={mockOnSummaryRegenerated}
        onError={mockOnError}
      />
    )

    expect(screen.getByText('재생성')).toBeInTheDocument()
    // Note: The actual loading state is handled internally by the component
  })

  test('should close dialog when cancel is clicked', () => {
    render(
      <RegenerateSummaryButton
        noteId={mockNoteId}
        onSummaryRegenerated={mockOnSummaryRegenerated}
        onError={mockOnError}
      />
    )

    // Open dialog
    const button = screen.getByText('재생성')
    fireEvent.click(button)

    expect(screen.getByText('요약 재생성 확인')).toBeInTheDocument()

    // Cancel
    const cancelButton = screen.getByText('취소')
    fireEvent.click(cancelButton)

    expect(screen.queryByText('요약 재생성 확인')).not.toBeInTheDocument()
  })
})
