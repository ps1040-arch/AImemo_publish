// jest.config.js
// Jest 테스트 설정 파일
// TypeScript와 Next.js 환경에서 테스트를 실행하기 위한 설정
// 관련 파일: __tests__/ai/gemini-client.test.ts, package.json

// eslint-disable-next-line @typescript-eslint/no-require-imports
const nextJest = require('next/jest')

const createJestConfig = nextJest({
  // Next.js 앱의 경로를 제공
  dir: './',
})

// Jest에 전달할 사용자 정의 설정
const customJestConfig = {
  setupFilesAfterEnv: ['<rootDir>/jest.setup.js'],
  testEnvironment: 'jsdom',
  testMatch: [
    '**/__tests__/**/*.(test|spec).(js|jsx|ts|tsx)',
    '**/*.(test|spec).(js|jsx|ts|tsx)'
  ],
  collectCoverageFrom: [
    'lib/**/*.{js,jsx,ts,tsx}',
    '!lib/**/*.d.ts',
    '!lib/**/*.stories.{js,jsx,ts,tsx}'
  ],
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/$1',
    '^@google/genai$': '<rootDir>/__mocks__/@google/genai.js'
  },
  transformIgnorePatterns: [
    'node_modules/(?!(@google/genai|@google/generative-ai|@google/ai|@google)/)'
  ]
}

// createJestConfig는 next/jest가 Next.js 설정을 로드할 수 있도록 비동기로 내보내집니다
module.exports = createJestConfig(customJestConfig)