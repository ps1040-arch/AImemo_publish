// components/notes/edit-summary-button.tsx
// 요약 편집 버튼 컴포넌트
// AI 생성 요약을 수동으로 편집할 수 있는 버튼 제공
// 관련 파일: components/notes/summary-edit-form.tsx, lib/notes/summary-actions.ts

'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Edit3 } from 'lucide-react'

interface EditSummaryButtonProps {
  noteId: string
  onEditModeChange: (isEditing: boolean) => void
  disabled?: boolean
}

export function EditSummaryButton({ 
  noteId, 
  onEditModeChange, 
  disabled = false 
}: EditSummaryButtonProps) {
  const [isEditing, setIsEditing] = useState(false)

  const handleEditClick = () => {
    const newEditingState = !isEditing
    setIsEditing(newEditingState)
    onEditModeChange(newEditingState)
  }

  return (
    <Button
      onClick={handleEditClick}
      variant="outline"
      size="sm"
      disabled={disabled}
      className="gap-2 text-blue-600 hover:text-blue-700"
    >
      <Edit3 className="h-4 w-4" />
      {isEditing ? '편집 취소' : '편집'}
    </Button>
  )
}
