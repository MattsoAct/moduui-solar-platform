// Application constants

export const APP_CONFIG = {
  name: '모두의 태양광',
  description: '시민참여형 재생에너지 투자 플랫폼',
  version: '1.0.0',
} as const

export const INVESTMENT_CONFIG = {
  FIXED_CONTRIBUTION: 100000, // 100,000 KRW
  MINIMUM_INVESTMENT: 10000000, // 10,000,000 KRW
  MAXIMUM_INVESTMENT: 100000000, // 100,000,000 KRW
} as const

export const API_ROUTES = {
  AUTH: {
    REGISTER: '/api/auth/register',
    LOGIN: '/api/auth/login',
    LOGOUT: '/api/auth/logout',
    REFRESH: '/api/auth/refresh',
    VERIFY_IDENTITY: '/api/auth/verify-identity',
  },
  PROJECTS: {
    LIST: '/api/projects',
    DETAILS: '/api/projects/:id',
  },
  INVESTMENTS: {
    APPLY: '/api/investments/apply',
    HISTORY: '/api/investments/history',
    CALCULATE: '/api/investments/calculate',
  },
  MEMBERS: {
    PROFILE: '/api/members/profile',
    DASHBOARD: '/api/members/dashboard',
    DOCUMENTS: '/api/members/documents',
  },
} as const

export const VALIDATION_RULES = {
  PASSWORD: {
    MIN_LENGTH: 8,
    REQUIRE_UPPERCASE: true,
    REQUIRE_LOWERCASE: true,
    REQUIRE_NUMBER: true,
    REQUIRE_SPECIAL: true,
  },
  PHONE: {
    PATTERN: /^010-\d{4}-\d{4}$/,
  },
  EMAIL: {
    PATTERN: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  },
} as const

export const ERROR_CODES = {
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  AUTHENTICATION_ERROR: 'AUTHENTICATION_ERROR',
  AUTHORIZATION_ERROR: 'AUTHORIZATION_ERROR',
  BUSINESS_LOGIC_ERROR: 'BUSINESS_LOGIC_ERROR',
  EXTERNAL_SERVICE_ERROR: 'EXTERNAL_SERVICE_ERROR',
  SYSTEM_ERROR: 'SYSTEM_ERROR',
} as const