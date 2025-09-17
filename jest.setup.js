// jest.setup.js
// Jest 테스트 설정 파일
// 테스트 실행 전에 필요한 전역 설정을 정의
// 관련 파일: jest.config.js, __tests__/ai/gemini-client.test.ts

import '@testing-library/jest-dom'

// 환경변수 설정
process.env.NODE_ENV = 'test'

// 콘솔 로그 억제 (테스트 중 불필요한 로그 방지)
global.console = {
  ...console,
  log: jest.fn(),
  debug: jest.fn(),
  info: jest.fn(),
  warn: jest.fn(),
  error: jest.fn(),
}
