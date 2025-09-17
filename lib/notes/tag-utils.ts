// lib/notes/tag-utils.ts
// 태그 생성 관련 유틸리티 함수들
// 태그 검증, 프롬프트 생성, 응답 파싱 등의 로직을 담당
// 관련 파일: lib/notes/tag-actions.ts, lib/ai/utils.ts

import { estimateTokens, validateTokenLimit } from '@/lib/ai/utils'

export interface TagValidationResult {
  isValid: boolean
  error?: string
}

export interface NoteData {
  id: string
  title: string
  content: string | null
  userId: string
}

/**
 * 노트가 태그 생성에 적합한지 검증합니다.
 */
export function validateNoteForTags(note: NoteData): TagValidationResult {
  // 노트 내용이 있는지 확인
  if (!note.content || note.content.trim().length === 0) {
    return {
      isValid: false,
      error: '노트 내용이 없어 태그를 생성할 수 없습니다.'
    }
  }

  // 최소 길이 확인 (너무 짧으면 태그 생성이 어려움)
  if (note.content.trim().length < 10) {
    return {
      isValid: false,
      error: '노트 내용이 너무 짧아 태그를 생성할 수 없습니다.'
    }
  }

  // 토큰 제한 확인
  const totalTokens = estimateTokens(note.title + ' ' + note.content)
  const tokenValidation = validateTokenLimit(totalTokens, 8000)
  
  if (!tokenValidation) {
    return {
      isValid: false,
      error: '토큰 사용량이 제한을 초과했습니다.'
    }
  }

  return { isValid: true }
}

/**
 * 태그 생성을 위한 프롬프트를 생성합니다.
 */
export function createTagPrompt(title: string, content: string): string {
  return `다음 노트 내용을 분석하여 최대 6개의 관련성 높은 태그를 생성해주세요:

노트 제목: ${title}
노트 내용: ${content}

태그 요구사항:
- 노트 내용과 직접적으로 관련된 키워드
- 명사형으로 간결하게 표현
- 중복되지 않는 서로 다른 개념
- 최대 6개까지
- JSON 배열 형태로 응답

응답 형식:
["태그1", "태그2", "태그3", "태그4", "태그5", "태그6"]`
}

/**
 * AI 응답에서 태그 배열을 파싱합니다.
 */
export function parseTagResponse(response: string): string[] {
  try {
    // JSON 배열 형태로 파싱 시도
    const tags = JSON.parse(response.trim())
    
    if (!Array.isArray(tags)) {
      throw new Error('응답이 배열 형태가 아닙니다.')
    }

    // 태그 검증 및 정리
    const validTags = tags
      .filter((tag) => typeof tag === 'string' && tag.trim().length > 0)
      .map((tag) => tag.trim())
      .filter((tag, index, arr) => arr.indexOf(tag) === index) // 중복 제거
      .slice(0, 6) // 최대 6개로 제한

    return validTags
  } catch (error) {
    console.error('Tag response parsing error:', error)
    throw new Error('AI 응답을 파싱할 수 없습니다.')
  }
}

/**
 * 태그 배열의 유효성을 검증합니다.
 */
export function validateTags(tags: string[]): TagValidationResult {
  if (tags.length === 0) {
    return {
      isValid: false,
      error: '생성된 태그가 없습니다.'
    }
  }

  if (tags.length > 6) {
    return {
      isValid: false,
      error: '태그가 너무 많습니다. 최대 6개까지 가능합니다.'
    }
  }

  // 각 태그의 길이 확인
  for (const tag of tags) {
    if (tag.length > 50) {
      return {
        isValid: false,
        error: '태그가 너무 깁니다. 50자 이하로 작성해주세요.'
      }
    }
  }

  return { isValid: true }
}
