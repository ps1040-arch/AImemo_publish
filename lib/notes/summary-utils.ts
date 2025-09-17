// lib/notes/summary-utils.ts
// 요약 생성 관련 유틸리티 함수들
// Server Actions가 아닌 일반 유틸리티 함수들을 포함
// 관련 파일: lib/notes/summary-actions.ts, lib/ai/utils.ts

import { estimateTokens, validateTokenLimit } from '@/lib/ai/utils'

export interface SummaryValidationResult {
  isValid: boolean
  bulletPoints: string[]
  error?: string
}

/**
 * 노트 내용을 검증하고 요약 생성을 위한 프롬프트를 생성합니다.
 */
export function validateNoteForSummary(note: { title: string; content: string | null }): SummaryValidationResult {
  if (!note.content || note.content.trim().length === 0) {
    return {
      isValid: false,
      bulletPoints: [],
      error: '노트 내용이 비어있어 요약을 생성할 수 없습니다.'
    }
  }

  // 토큰 수 계산
  const contentTokens = estimateTokens(note.content)
  const titleTokens = estimateTokens(note.title)
  const totalInputTokens = contentTokens + titleTokens

  // 토큰 제한 검증 (8k 토큰 제한, 응답용 2k 토큰 예약)
  if (!validateTokenLimit(totalInputTokens, 6000)) {
    return {
      isValid: false,
      bulletPoints: [],
      error: `노트가 너무 깁니다. (예상 토큰: ${totalInputTokens}, 최대 허용: 6000)`
    }
  }

  return {
    isValid: true,
    bulletPoints: []
  }
}

/**
 * 요약 생성을 위한 프롬프트를 생성합니다.
 */
export function createSummaryPrompt(title: string, content: string): string {
  return `다음 노트 내용을 3-6개의 불릿 포인트로 요약해주세요:

노트 제목: ${title}
노트 내용: ${content}

요약 요구사항:
- 핵심 내용만 포함
- 간결하고 명확한 문장
- 3-6개 불릿 포인트
- 순수 JSON 배열 형태로만 응답 (마크다운 코드 블록 없이)

응답 형식 (마크다운 없이 순수 JSON만):
["불릿 포인트 1", "불릿 포인트 2", "불릿 포인트 3"]`
}

/**
 * Gemini API 응답을 파싱하여 불릿 포인트 배열을 추출합니다.
 */
export function parseSummaryResponse(response: string): string[] {
  try {
    // 마크다운 코드 블록 제거
    let cleanResponse = response.trim()
    
    // ```json ... ``` 형태의 마크다운 코드 블록 제거
    if (cleanResponse.startsWith('```json') && cleanResponse.endsWith('```')) {
      cleanResponse = cleanResponse.slice(7, -3).trim()
    } else if (cleanResponse.startsWith('```') && cleanResponse.endsWith('```')) {
      cleanResponse = cleanResponse.slice(3, -3).trim()
    }

    // JSON 배열 형태로 파싱 시도
    const parsed = JSON.parse(cleanResponse)

    if (Array.isArray(parsed)) {
      // 유효한 불릿 포인트만 필터링
      const bulletPoints = parsed
        .filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
        .map(item => item.trim())
        .slice(0, 6) // 최대 6개로 제한

      if (bulletPoints.length >= 3) {
        return bulletPoints
      }
    }

    // JSON 파싱 실패 시 줄바꿈으로 분리 시도
    const lines = cleanResponse
      .split('\n')
      .map(line => line.trim())
      .filter(line => line.length > 0 && (line.startsWith('-') || line.startsWith('•') || line.startsWith('*')))
      .map(line => line.replace(/^[-•*]\s*/, '').trim())
      .filter(line => line.length > 0)
      .slice(0, 6)

    if (lines.length >= 3) {
      return lines
    }

    // 추가: 일반 텍스트에서 줄바꿈으로 분리된 내용 처리
    const textLines = cleanResponse
      .split('\n')
      .map(line => line.trim())
      .filter(line => line.length > 0)
      .slice(0, 6)

    if (textLines.length >= 3) {
      return textLines
    }

    // 마지막 수단: 문장 단위로 분리
    const sentences = cleanResponse
      .split(/[.!?]\s+/)
      .map(sentence => sentence.trim())
      .filter(sentence => sentence.length > 10)
      .slice(0, 6)

    return sentences.length >= 3 ? sentences : []

  } catch (error) {
    console.error('Summary response parsing error:', error)
    
    // JSON 파싱 실패 시 원본 텍스트에서 직접 추출 시도
    const fallbackLines = response
      .split('\n')
      .map(line => line.trim())
      .filter(line => line.length > 0 && !line.startsWith('```'))
      .slice(0, 6)
    
    return fallbackLines.length >= 3 ? fallbackLines : []
  }
}
