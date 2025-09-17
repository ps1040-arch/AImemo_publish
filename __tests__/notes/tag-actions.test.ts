// __tests__/notes/tag-actions.test.ts
// 태그 관련 서버 액션 단위 테스트
// generateTags, getNoteTags, deleteNoteTag 함수들의 테스트
// 관련 파일: lib/notes/tag-actions.ts, lib/notes/tag-utils.ts

import { 
  generateTags, 
  getNoteTags, 
  deleteNoteTag, 
  deleteAllNoteTags,
  regenerateTags,
  editTags
} from '@/lib/notes/tag-actions'
import { getGeminiClient } from '@/lib/ai/gemini-client'
import { db } from '@/lib/db/connection'
import { createClient } from '@/lib/supabase/server'

// Mock 설정
jest.mock('@/lib/ai/gemini-client')
jest.mock('@/lib/db/connection')
jest.mock('@/lib/supabase/server')

const mockGetGeminiClient = getGeminiClient as jest.MockedFunction<typeof getGeminiClient>
const mockDb = db as jest.Mocked<typeof db>
const mockCreateClient = createClient as jest.MockedFunction<typeof createClient>

describe('Tag Actions', () => {
  const mockUser = { id: 'user-123' }
  const mockNote = {
    id: 'note-123',
    title: '테스트 노트',
    content: '이것은 테스트 노트 내용입니다.',
    userId: 'user-123',
    createdAt: new Date(),
    updatedAt: new Date()
  }

  beforeEach(() => {
    jest.clearAllMocks()
    
    // Supabase mock 설정
    mockCreateClient.mockResolvedValue({
      auth: {
        getUser: jest.fn().mockResolvedValue({
          data: { user: mockUser }
        })
      }
    } as any)
  })

  describe('generateTags', () => {
    it('성공적으로 태그를 생성해야 한다', async () => {
      // Mock 설정
      const mockGeminiClient = {
        generateText: jest.fn().mockResolvedValue({
          text: '["테스트", "AI", "태그"]',
          usage: {
            inputTokens: 100,
            outputTokens: 50,
            totalTokens: 150
          }
        })
      }
      mockGetGeminiClient.mockReturnValue(mockGeminiClient as any)

      // DB mock 설정
      mockDb.select.mockReturnValue({
        from: jest.fn().mockReturnValue({
          where: jest.fn().mockReturnValue({
            limit: jest.fn().mockResolvedValue([mockNote])
          })
        })
      } as any)

      mockDb.delete.mockReturnValue({
        where: jest.fn().mockResolvedValue(undefined)
      } as any)

      mockDb.insert.mockReturnValue({
        values: jest.fn().mockReturnValue({
          returning: jest.fn().mockResolvedValue([{ id: 'tag-1' }])
        })
      } as any)

      // 테스트 실행
      const result = await generateTags('note-123')

      // 검증
      expect(result.success).toBe(true)
      expect(result.tags).toEqual(['테스트', 'AI', '태그'])
      expect(result.usage).toBeDefined()
    })

    it('인증되지 않은 사용자에게 에러를 반환해야 한다', async () => {
      // 인증 실패 mock
      mockCreateClient.mockResolvedValue({
        auth: {
          getUser: jest.fn().mockResolvedValue({
            data: { user: null }
          })
        }
      } as any)

      const result = await generateTags('note-123')

      expect(result.success).toBe(false)
      expect(result.error).toBe('인증이 필요합니다.')
    })

    it('노트를 찾을 수 없을 때 에러를 반환해야 한다', async () => {
      // 노트 없음 mock
      mockDb.select.mockReturnValue({
        from: jest.fn().mockReturnValue({
          where: jest.fn().mockReturnValue({
            limit: jest.fn().mockResolvedValue([])
          })
        })
      } as any)

      const result = await generateTags('note-123')

      expect(result.success).toBe(false)
      expect(result.error).toBe('노트를 찾을 수 없습니다.')
    })

    it('노트 내용이 없을 때 에러를 반환해야 한다', async () => {
      const emptyNote = { ...mockNote, content: null }
      
      mockDb.select.mockReturnValue({
        from: jest.fn().mockReturnValue({
          where: jest.fn().mockReturnValue({
            limit: jest.fn().mockResolvedValue([emptyNote])
          })
        })
      } as any)

      const result = await generateTags('note-123')

      expect(result.success).toBe(false)
      expect(result.error).toBe('노트 내용이 없어 태그를 생성할 수 없습니다.')
    })

    it('AI 응답이 잘못된 형식일 때 에러를 반환해야 한다', async () => {
      const mockGeminiClient = {
        generateText: jest.fn().mockResolvedValue({
          text: '잘못된 응답 형식',
          usage: { inputTokens: 100, outputTokens: 50, totalTokens: 150 }
        })
      }
      mockGetGeminiClient.mockReturnValue(mockGeminiClient as any)

      mockDb.select.mockReturnValue({
        from: jest.fn().mockReturnValue({
          where: jest.fn().mockReturnValue({
            limit: jest.fn().mockResolvedValue([mockNote])
          })
        })
      } as any)

      const result = await generateTags('note-123')

      expect(result.success).toBe(false)
      expect(result.error).toContain('AI 응답을 파싱할 수 없습니다')
    })
  })

  describe('getNoteTags', () => {
    it('성공적으로 태그를 조회해야 한다', async () => {
      const mockTags = [
        { tag: '테스트' },
        { tag: 'AI' },
        { tag: '태그' }
      ]

      mockDb.select.mockReturnValue({
        from: jest.fn().mockReturnValue({
          where: jest.fn().mockReturnValue({
            orderBy: jest.fn().mockResolvedValue(mockTags)
          })
        })
      } as any)

      // 노트 소유권 확인 mock
      mockDb.select.mockReturnValueOnce({
        from: jest.fn().mockReturnValue({
          where: jest.fn().mockReturnValue({
            limit: jest.fn().mockResolvedValue([mockNote])
          })
        })
      } as any)

      const result = await getNoteTags('note-123')

      expect(result.success).toBe(true)
      expect(result.tags).toEqual(['테스트', 'AI', '태그'])
    })

    it('인증되지 않은 사용자에게 에러를 반환해야 한다', async () => {
      mockCreateClient.mockResolvedValue({
        auth: {
          getUser: jest.fn().mockResolvedValue({
            data: { user: null }
          })
        }
      } as any)

      const result = await getNoteTags('note-123')

      expect(result.success).toBe(false)
      expect(result.error).toBe('인증이 필요합니다.')
    })
  })

  describe('deleteNoteTag', () => {
    it('성공적으로 태그를 삭제해야 한다', async () => {
      mockDb.select.mockReturnValue({
        from: jest.fn().mockReturnValue({
          where: jest.fn().mockReturnValue({
            limit: jest.fn().mockResolvedValue([mockNote])
          })
        })
      } as any)

      mockDb.delete.mockReturnValue({
        where: jest.fn().mockResolvedValue(undefined)
      } as any)

      const result = await deleteNoteTag('note-123', '테스트')

      expect(result.success).toBe(true)
    })

    it('인증되지 않은 사용자에게 에러를 반환해야 한다', async () => {
      mockCreateClient.mockResolvedValue({
        auth: {
          getUser: jest.fn().mockResolvedValue({
            data: { user: null }
          })
        }
      } as any)

      const result = await deleteNoteTag('note-123', '테스트')

      expect(result.success).toBe(false)
      expect(result.error).toBe('인증이 필요합니다.')
    })
  })

  describe('deleteAllNoteTags', () => {
    it('성공적으로 모든 태그를 삭제해야 한다', async () => {
      mockDb.select.mockReturnValue({
        from: jest.fn().mockReturnValue({
          where: jest.fn().mockReturnValue({
            limit: jest.fn().mockResolvedValue([mockNote])
          })
        })
      } as any)

      mockDb.delete.mockReturnValue({
        where: jest.fn().mockResolvedValue(undefined)
      } as any)

      const result = await deleteAllNoteTags('note-123')

      expect(result.success).toBe(true)
    })
  })

  describe('editTags', () => {
    it('유효한 태그로 편집이 성공해야 한다', async () => {
      const noteId = 'test-note-id'
      const newTags = ['편집된태그1', '편집된태그2', '편집된태그3']

      // Mock user authentication
      mockCreateClient.mockResolvedValue({
        auth: {
          getUser: jest.fn().mockResolvedValue({
            data: { user: mockUser }
          })
        }
      } as any)

      // Mock note exists
      mockDb.select.mockReturnValueOnce({
        from: jest.fn().mockReturnValue({
          where: jest.fn().mockReturnValue({
            limit: jest.fn().mockResolvedValue([mockNote])
          })
        })
      } as any)

      // Mock delete and insert operations
      mockDb.delete.mockReturnValue({
        where: jest.fn().mockResolvedValue(undefined)
      } as any)
      mockDb.insert.mockReturnValue({
        values: jest.fn().mockResolvedValue(undefined)
      } as any)

      const result = await editTags(noteId, newTags)

      expect(result.success).toBe(true)
      expect(result.tags).toEqual(newTags)
      expect(mockDb.delete).toHaveBeenCalled()
      expect(mockDb.insert).toHaveBeenCalled()
    })

    it('인증되지 않은 사용자에게 에러를 반환해야 한다', async () => {
      const noteId = 'test-note-id'
      const newTags = ['편집된태그1', '편집된태그2']

      // Mock no user
      mockCreateClient.mockResolvedValue({
        auth: {
          getUser: jest.fn().mockResolvedValue({
            data: { user: null }
          })
        }
      } as any)

      const result = await editTags(noteId, newTags)

      expect(result.success).toBe(false)
      expect(result.error).toBe('인증이 필요합니다.')
    })

    it('존재하지 않는 노트에 대해 에러를 반환해야 한다', async () => {
      const noteId = 'non-existent-note'
      const newTags = ['편집된태그1', '편집된태그2']

      // Mock user authentication
      mockCreateClient.mockResolvedValue({
        auth: {
          getUser: jest.fn().mockResolvedValue({
            data: { user: mockUser }
          })
        }
      } as any)

      // Mock note not found
      mockDb.select.mockReturnValueOnce({
        from: jest.fn().mockReturnValue({
          where: jest.fn().mockReturnValue({
            limit: jest.fn().mockResolvedValue([])
          })
        })
      } as any)

      const result = await editTags(noteId, newTags)

      expect(result.success).toBe(false)
      expect(result.error).toBe('노트를 찾을 수 없습니다.')
    })

    it('태그가 너무 많을 때 에러를 반환해야 한다', async () => {
      const noteId = 'test-note-id'
      const newTags = Array.from({ length: 7 }, (_, i) => `태그${i + 1}`) // 7개

      // Mock user authentication
      mockCreateClient.mockResolvedValue({
        auth: {
          getUser: jest.fn().mockResolvedValue({
            data: { user: mockUser }
          })
        }
      } as any)

      // Mock note exists
      mockDb.select.mockReturnValueOnce({
        from: jest.fn().mockReturnValue({
          where: jest.fn().mockReturnValue({
            limit: jest.fn().mockResolvedValue([mockNote])
          })
        })
      } as any)

      const result = await editTags(noteId, newTags)

      expect(result.success).toBe(false)
      expect(result.error).toBe('태그는 최대 6개까지만 가능합니다.')
    })

    it('태그가 너무 길 때 에러를 반환해야 한다', async () => {
      const noteId = 'test-note-id'
      const longTag = 'a'.repeat(21) // 21자
      const newTags = ['태그1', '태그2', longTag]

      // Mock user authentication
      mockCreateClient.mockResolvedValue({
        auth: {
          getUser: jest.fn().mockResolvedValue({
            data: { user: mockUser }
          })
        }
      } as any)

      // Mock note exists
      mockDb.select.mockReturnValueOnce({
        from: jest.fn().mockReturnValue({
          where: jest.fn().mockReturnValue({
            limit: jest.fn().mockResolvedValue([mockNote])
          })
        })
      } as any)

      const result = await editTags(noteId, newTags)

      expect(result.success).toBe(false)
      expect(result.error).toBe('각 태그는 20자 이하여야 합니다.')
    })

    it('잘못된 형식의 태그에 대해 에러를 반환해야 한다', async () => {
      const noteId = 'test-note-id'
      const newTags = ['태그1', '태그@#$', '태그3']

      // Mock user authentication
      mockCreateClient.mockResolvedValue({
        auth: {
          getUser: jest.fn().mockResolvedValue({
            data: { user: mockUser }
          })
        }
      } as any)

      // Mock note exists
      mockDb.select.mockReturnValueOnce({
        from: jest.fn().mockReturnValue({
          where: jest.fn().mockReturnValue({
            limit: jest.fn().mockResolvedValue([mockNote])
          })
        })
      } as any)

      const result = await editTags(noteId, newTags)

      expect(result.success).toBe(false)
      expect(result.error).toBe('태그는 한글, 영문, 숫자, 공백, 하이픈, 언더스코어만 사용할 수 있습니다.')
    })

    it('빈 태그 배열로도 성공해야 한다', async () => {
      const noteId = 'test-note-id'
      const newTags: string[] = []

      // Mock user authentication
      mockCreateClient.mockResolvedValue({
        auth: {
          getUser: jest.fn().mockResolvedValue({
            data: { user: mockUser }
          })
        }
      } as any)

      // Mock note exists
      mockDb.select.mockReturnValueOnce({
        from: jest.fn().mockReturnValue({
          where: jest.fn().mockReturnValue({
            limit: jest.fn().mockResolvedValue([mockNote])
          })
        })
      } as any)

      // Mock delete operation
      mockDb.delete.mockReturnValue({
        where: jest.fn().mockResolvedValue(undefined)
      } as any)

      const result = await editTags(noteId, newTags)

      expect(result.success).toBe(true)
      expect(result.tags).toEqual([])
      expect(mockDb.delete).toHaveBeenCalled()
      expect(mockDb.insert).not.toHaveBeenCalled()
    })
  })
})
