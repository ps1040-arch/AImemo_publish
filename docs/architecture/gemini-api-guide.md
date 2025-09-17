# Gemini API 연동 가이드 (Context7 MCP 기반)

## 개요

Google Gemini API를 활용하여 AI 기반 요약 및 태깅 기능을 구현하기 위한 상세 가이드입니다. `@google/genai` 라이브러리를 사용하여 서버사이드에서 안전하게 API를 호출합니다.

**참고**: 이 문서는 Context7 MCP를 통해 Google Gen AI JavaScript SDK의 공식 문서를 기반으로 작성되었습니다.

## 1. 라이브러리 설치 및 설정

### 1.1 패키지 설치

```bash
# 올바른 패키지명 사용 (@google/genai)
pnpm add @google/genai
```

**주의**: `@google/generative-ai`가 아닌 `@google/genai`를 사용해야 합니다. 이는 Google의 새로운 통합 SDK입니다.

### 1.2 환경변수 설정

```bash
# .env.local
GEMINI_API_KEY=your_gemini_api_key_here
```

```bash
# .env.production
GEMINI_API_KEY=your_gemini_api_key_here
```

### 1.3 API 키 생성

1. [Google AI Studio](https://aistudio.google.com/) 접속
2. "Get API Key" 클릭
3. 새 API 키 생성 또는 기존 키 사용
4. 생성된 키를 환경변수에 설정

## 2. 기본 설정 및 초기화

### 2.1 Google Gen AI 클라이언트 초기화

```typescript
// lib/ai/gemini-client.ts
import { GoogleGenAI } from '@google/genai';

// API 키로 클라이언트 초기화
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY!
});

export const geminiClient = {
  // 요약용 모델 (빠르고 효율적)
  summaryModel: 'gemini-2.0-flash-001',
  
  // 태그용 모델 (정확성 중시)
  tagModel: 'gemini-2.0-flash-001',
  
  // 클라이언트 인스턴스
  client: ai
};
```

### 2.2 타입 정의

```typescript
// lib/ai/types.ts
export interface SummaryRequest {
  content: string;
  noteId: string;
}

export interface SummaryResponse {
  summary: string;
  success: boolean;
  error?: string;
}

export interface TagRequest {
  content: string;
  noteId: string;
}

export interface TagResponse {
  tags: string[];
  success: boolean;
  error?: string;
}

export interface GeminiError {
  code: number;
  message: string;
  status: string;
}
```

## 3. 요약 생성 기능

### 3.1 요약 생성 함수

```typescript
// lib/ai/summary-service.ts
import { geminiClient } from './gemini-client';
import { SummaryRequest, SummaryResponse } from './types';

export async function generateSummary({ content, noteId }: SummaryRequest): Promise<SummaryResponse> {
  try {
    // 토큰 제한 검증 (8k 토큰)
    if (content.length > 8000) {
      return {
        summary: '',
        success: false,
        error: 'Content exceeds 8k token limit'
      };
    }

    const prompt = `
다음 노트 내용을 3-6개의 불릿 포인트로 요약해주세요. 
요약은 핵심 내용만 간결하게 정리하고, 한국어로 작성해주세요.

노트 내용:
${content}

요약 형식:
• 첫 번째 핵심 내용
• 두 번째 핵심 내용
• 세 번째 핵심 내용
`;

    // Google Gen AI SDK 사용법 (Context7 기반)
    const response = await geminiClient.client.models.generateContent({
      model: geminiClient.summaryModel,
      contents: prompt,
      config: {
        temperature: 0.3,
        maxOutputTokens: 1024,
        topP: 0.8,
        topK: 40
      }
    });

    return {
      summary: response.text?.trim() || '',
      success: true
    };

  } catch (error) {
    console.error('Summary generation failed:', error);
    return {
      summary: '',
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    };
  }
}
```

### 3.2 태그 생성 함수

```typescript
// lib/ai/tag-service.ts
import { geminiClient } from './gemini-client';
import { TagRequest, TagResponse } from './types';

export async function generateTags({ content, noteId }: TagRequest): Promise<TagResponse> {
  try {
    // 토큰 제한 검증
    if (content.length > 8000) {
      return {
        tags: [],
        success: false,
        error: 'Content exceeds 8k token limit'
      };
    }

    const prompt = `
다음 노트 내용을 분석하여 최대 6개의 관련 태그를 생성해주세요.
태그는 한국어로 작성하고, 콤마로 구분해주세요.

노트 내용:
${content}

태그 생성 규칙:
- 노트의 주요 주제와 키워드 기반
- 2-4글자 정도의 간결한 태그
- 최대 6개까지
- 콤마로 구분

태그:`;

    // Google Gen AI SDK 사용법 (Context7 기반)
    const response = await geminiClient.client.models.generateContent({
      model: geminiClient.tagModel,
      contents: prompt,
      config: {
        temperature: 0.1,
        maxOutputTokens: 256,
        topP: 0.9,
        topK: 20
      }
    });

    // 태그 파싱 및 정리
    const tagText = response.text || '';
    const tags = tagText
      .split(',')
      .map(tag => tag.trim())
      .filter(tag => tag.length > 0)
      .slice(0, 6);

    return {
      tags,
      success: true
    };

  } catch (error) {
    console.error('Tag generation failed:', error);
    return {
      tags: [],
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    };
  }
}
```

## 4. 스트리밍 응답 처리

### 4.1 스트리밍 요약 생성

```typescript
// lib/ai/streaming-service.ts
import { geminiClient } from './gemini-client';

export async function generateSummaryStream(content: string): Promise<AsyncGenerator<string>> {
  const response = await geminiClient.client.models.generateContentStream({
    model: geminiClient.summaryModel,
    contents: content,
    config: {
      temperature: 0.3,
      maxOutputTokens: 1024
    }
  });

  return response;
}

// 사용 예시
export async function handleStreamingSummary(content: string) {
  const stream = await generateSummaryStream(content);
  
  for await (const chunk of stream) {
    console.log(chunk.text); // 실시간으로 응답 출력
  }
}
```

## 5. 채팅 세션 활용

### 5.1 다중 턴 대화를 통한 요약

```typescript
// lib/ai/chat-service.ts
import { geminiClient } from './gemini-client';

export async function generateSummaryWithChat(content: string): Promise<string> {
  // 채팅 세션 생성
  const chat = geminiClient.client.chats.create({
    model: geminiClient.summaryModel,
    config: {
      temperature: 0.3,
      maxOutputTokens: 1024
    }
  });

  // 첫 번째 메시지: 요약 요청
  let response = await chat.sendMessage({
    message: `다음 내용을 3-6개의 불릿 포인트로 요약해주세요:\n\n${content}`
  });

  // 필요시 추가 질문으로 요약 개선
  if (response.text && response.text.length < 100) {
    response = await chat.sendMessage({
      message: "더 자세하고 구체적으로 요약해주세요."
    });
  }

  return response.text || '';
}
```

## 6. Server Actions 구현

### 6.1 요약 생성 Server Action

```typescript
// lib/notes/actions.ts (기존 파일에 추가)
import { generateSummary } from '@/lib/ai/summary-service';
import { generateTags } from '@/lib/ai/tag-service';
import { db } from '@/lib/db/connection';
import { summaries, noteTags } from '@/lib/db/schema/notes';
import { eq } from 'drizzle-orm';

export async function generateAISummary(noteId: string, content: string) {
  try {
    // 사용자 권한 검증
    const user = await getUser();
    if (!user) {
      throw new Error('Unauthorized');
    }

    // 요약 생성
    const summaryResult = await generateSummary({ content, noteId });
    
    if (!summaryResult.success) {
      throw new Error(summaryResult.error || 'Summary generation failed');
    }

    // 데이터베이스에 저장
    await db.insert(summaries).values({
      noteId,
      model: 'gemini-2.0-flash-001',
      content: summaryResult.summary,
      createdAt: new Date()
    });

    return {
      success: true,
      summary: summaryResult.summary
    };

  } catch (error) {
    console.error('AI summary generation failed:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    };
  }
}

export async function generateAITags(noteId: string, content: string) {
  try {
    // 사용자 권한 검증
    const user = await getUser();
    if (!user) {
      throw new Error('Unauthorized');
    }

    // 태그 생성
    const tagResult = await generateTags({ content, noteId });
    
    if (!tagResult.success) {
      throw new Error(tagResult.error || 'Tag generation failed');
    }

    // 기존 태그 삭제 후 새 태그 저장
    await db.delete(noteTags).where(eq(noteTags.noteId, noteId));
    
    if (tagResult.tags.length > 0) {
      await db.insert(noteTags).values(
        tagResult.tags.map(tag => ({
          noteId,
          tag
        }))
      );
    }

    return {
      success: true,
      tags: tagResult.tags
    };

  } catch (error) {
    console.error('AI tag generation failed:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    };
  }
}
```

## 7. 에러 핸들링 및 재시도 로직

### 7.1 재시도 유틸리티

```typescript
// lib/ai/retry-utils.ts
export async function withRetry<T>(
  fn: () => Promise<T>,
  maxRetries: number = 3,
  delay: number = 1000
): Promise<T> {
  let lastError: Error;

  for (let i = 0; i < maxRetries; i++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error as Error;
      
      if (i === maxRetries - 1) {
        throw lastError;
      }
      
      // 지수 백오프
      await new Promise(resolve => setTimeout(resolve, delay * Math.pow(2, i)));
    }
  }
  
  throw lastError!;
}
```

### 7.2 타임아웃 설정

```typescript
// lib/ai/timeout-utils.ts
export function withTimeout<T>(
  promise: Promise<T>,
  timeoutMs: number = 10000
): Promise<T> {
  return Promise.race([
    promise,
    new Promise<never>((_, reject) => {
      setTimeout(() => reject(new Error('Request timeout')), timeoutMs);
    })
  ]);
}
```

### 7.3 개선된 요약 서비스 (에러 핸들링 포함)

```typescript
// lib/ai/robust-summary-service.ts
import { withRetry, withTimeout } from './retry-utils';
import { geminiClient } from './gemini-client';

export async function generateRobustSummary({ content, noteId }: SummaryRequest): Promise<SummaryResponse> {
  try {
    // 토큰 제한 검증
    if (content.length > 8000) {
      return {
        summary: '',
        success: false,
        error: 'Content exceeds 8k token limit'
      };
    }

    const generateContent = () => geminiClient.client.models.generateContent({
      model: geminiClient.summaryModel,
      contents: content,
      config: {
        temperature: 0.3,
        maxOutputTokens: 1024
      }
    });

    // 재시도 로직과 타임아웃 적용
    const response = await withRetry(
      () => withTimeout(generateContent(), 10000),
      3,
      1000
    );

    return {
      summary: response.text?.trim() || '',
      success: true
    };

  } catch (error) {
    console.error('Robust summary generation failed:', error);
    return {
      summary: '',
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    };
  }
}
```

## 8. 사용 예시

### 8.1 컴포넌트에서 사용

```typescript
// components/notes/ai-actions.tsx
'use client';

import { generateAISummary, generateAITags } from '@/lib/notes/actions';
import { useState } from 'react';

export function AIActions({ noteId, content }: { noteId: string; content: string }) {
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerateSummary = async () => {
    setIsGenerating(true);
    setError(null);
    
    try {
      const result = await generateAISummary(noteId, content);
      if (result.success) {
        // 성공 처리
        console.log('Summary generated:', result.summary);
      } else {
        setError(result.error || 'Failed to generate summary');
      }
    } catch (err) {
      setError('An unexpected error occurred');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleGenerateTags = async () => {
    setIsGenerating(true);
    setError(null);
    
    try {
      const result = await generateAITags(noteId, content);
      if (result.success) {
        // 성공 처리
        console.log('Tags generated:', result.tags);
      } else {
        setError(result.error || 'Failed to generate tags');
      }
    } catch (err) {
      setError('An unexpected error occurred');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="space-y-2">
      <button 
        onClick={handleGenerateSummary}
        disabled={isGenerating}
        className="px-4 py-2 bg-blue-500 text-white rounded disabled:opacity-50"
      >
        {isGenerating ? '요약 생성 중...' : 'AI 요약 생성'}
      </button>
      
      <button 
        onClick={handleGenerateTags}
        disabled={isGenerating}
        className="px-4 py-2 bg-green-500 text-white rounded disabled:opacity-50"
      >
        {isGenerating ? '태그 생성 중...' : 'AI 태그 생성'}
      </button>
      
      {error && (
        <p className="text-red-500 text-sm">{error}</p>
      )}
    </div>
  );
}
```

## 9. 테스트

### 9.1 단위 테스트 예시

```typescript
// lib/ai/summary-service.test.ts
import { generateSummary } from './summary-service';

// Mock @google/genai
jest.mock('@google/genai', () => ({
  GoogleGenAI: jest.fn().mockImplementation(() => ({
    models: {
      generateContent: jest.fn().mockResolvedValue({
        text: '• 테스트 요약 1\n• 테스트 요약 2'
      })
    }
  }))
}));

describe('generateSummary', () => {
  it('should generate summary successfully', async () => {
    const result = await generateSummary({
      content: '테스트 노트 내용',
      noteId: 'test-note-id'
    });

    expect(result.success).toBe(true);
    expect(result.summary).toContain('테스트 요약');
  });

  it('should handle content exceeding token limit', async () => {
    const longContent = 'a'.repeat(9000); // 8k 토큰 초과
    
    const result = await generateSummary({
      content: longContent,
      noteId: 'test-note-id'
    });

    expect(result.success).toBe(false);
    expect(result.error).toContain('8k token limit');
  });
});
```

## 10. 주의사항 및 모범 사례

### 10.1 보안
- API 키는 절대 클라이언트에 노출하지 않음
- 서버사이드에서만 API 호출
- 환경변수로 안전하게 관리

### 10.2 성능
- 토큰 제한 (8k) 준수
- 타임아웃 설정 (10초)
- 재시도 로직으로 안정성 확보
- 스트리밍 응답으로 사용자 경험 개선

### 10.3 비용 관리
- Gemini 무료 할당 활용
- 불필요한 API 호출 방지
- 캐싱 전략 고려

### 10.4 에러 처리
- 네트워크 오류 처리
- API 제한 처리
- 사용자 친화적 에러 메시지

## 11. Context7 MCP 참조 정보

이 문서는 Context7 MCP를 통해 다음 소스에서 정보를 수집했습니다:

- **라이브러리**: `/googleapis/js-genai` (Google Gen AI JavaScript SDK)
- **신뢰도 점수**: 8.5/10
- **코드 스니펫 수**: 1,265개
- **주요 기능**: 
  - `generateContent` - 기본 콘텐츠 생성
  - `generateContentStream` - 스트리밍 응답
  - `chats.create()` - 채팅 세션 관리
  - `chats.sendMessage()` - 메시지 전송

## 12. 참고 자료

- [Google AI Studio](https://aistudio.google.com/)
- [Gemini API 문서](https://ai.google.dev/docs)
- [@google/genai npm 패키지](https://www.npmjs.com/package/@google/genai)
- [Context7 MCP 소스](https://github.com/googleapis/js-genai)
- [Gemini API 쿡북](https://ai.google.dev/gemini-api/cookbook)