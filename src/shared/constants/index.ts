/**
 * Application-wide constants
 */

// Investment limits
export const INVESTMENT_LIMITS = {
  MIN_CONTRIBUTION: 100000, // 최소 출자금 10만원
  MAX_CONTRIBUTION: 10000000, // 최대 출자금 1천만원
  MIN_MEMBER_LOAN: 50000, // 최소 조합원대출 5만원
  MAX_MEMBER_LOAN: 50000000, // 최대 조합원대출 5천만원
} as const;

// Interest rates
export const INTEREST_RATES = {
  CONTRIBUTION_DIVIDEND: 0.05, // 출자금 배당률 5%
  MEMBER_LOAN_INTEREST: 0.04, // 조합원대출 이자율 4%
} as const;

// Validation rules
export const VALIDATION_RULES = {
  PASSWORD_MIN_LENGTH: 8,
  PASSWORD_MAX_LENGTH: 128,
  NAME_MIN_LENGTH: 2,
  NAME_MAX_LENGTH: 50,
  PHONE_NUMBER_PATTERN: /^01[0-9]-?[0-9]{4}-?[0-9]{4}$/,
  EMAIL_PATTERN: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
} as const;

// Business rules
export const BUSINESS_RULES = {
  DIVIDEND_CALCULATION_PERIOD: 'QUARTERLY', // 분기별 배당
  MINIMUM_INVESTMENT_PERIOD: 12, // 최소 투자기간 12개월
  EARLY_WITHDRAWAL_PENALTY: 0.02, // 조기 해지 수수료 2%
} as const;

// API configuration
export const API_CONFIG = {
  DEFAULT_PAGE_SIZE: 20,
  MAX_PAGE_SIZE: 100,
  REQUEST_TIMEOUT: 30000, // 30초
} as const;

// Error codes
export const ERROR_CODES = {
  // Authentication
  INVALID_CREDENTIALS: 'AUTH_001',
  TOKEN_EXPIRED: 'AUTH_002',
  UNAUTHORIZED: 'AUTH_003',
  
  // Validation
  VALIDATION_ERROR: 'VAL_001',
  INVALID_INPUT: 'VAL_002',
  
  // Business Logic
  INSUFFICIENT_FUNDS: 'BIZ_001',
  INVESTMENT_LIMIT_EXCEEDED: 'BIZ_002',
  PROJECT_NOT_AVAILABLE: 'BIZ_003',
  USER_NOT_VERIFIED: 'BIZ_004',
  
  // System
  INTERNAL_ERROR: 'SYS_001',
  DATABASE_ERROR: 'SYS_002',
  EXTERNAL_SERVICE_ERROR: 'SYS_003',
} as const;

// Event types
export const DOMAIN_EVENTS = {
  USER_REGISTERED: 'user.registered',
  USER_VERIFIED: 'user.verified',
  INVESTMENT_CREATED: 'investment.created',
  INVESTMENT_APPROVED: 'investment.approved',
  INVESTMENT_COMPLETED: 'investment.completed',
  PAYMENT_PROCESSED: 'payment.processed',
  DIVIDEND_CALCULATED: 'dividend.calculated',
  DIVIDEND_DISTRIBUTED: 'dividend.distributed',
} as const;