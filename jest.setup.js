import '@testing-library/jest-dom'

// Mock Next.js router
jest.mock('next/navigation', () => ({
  useRouter() {
    return {
      push: jest.fn(),
      replace: jest.fn(),
      prefetch: jest.fn(),
      back: jest.fn(),
      forward: jest.fn(),
      refresh: jest.fn(),
    }
  },
  useSearchParams() {
    return new URLSearchParams()
  },
  usePathname() {
    return '/'
  },
}))

// Mock environment variables
process.env.JWT_SECRET = 'test-jwt-secret'
process.env.DATABASE_URL = 'postgresql://test:test@localhost:5432/test'
process.env.REDIS_URL = 'redis://localhost:6379'

// Mock Prisma client
jest.mock('@/frameworks/database/PrismaManager', () => ({
  prisma: {
    user: {
      create: jest.fn(),
      findUnique: jest.fn(),
      findMany: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
    member: {
      create: jest.fn(),
      findUnique: jest.fn(),
      findMany: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
    project: {
      create: jest.fn(),
      findUnique: jest.fn(),
      findMany: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
    investment: {
      create: jest.fn(),
      findUnique: jest.fn(),
      findMany: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
    $transaction: jest.fn(),
  },
  prismaManager: {
    initialize: jest.fn(),
    disconnect: jest.fn(),
    isHealthy: jest.fn().mockReturnValue(true),
  },
  executeTransaction: jest.fn(),
}))

// Also mock the re-export
jest.mock('@/lib/prisma', () => ({
  prisma: {
    user: {
      create: jest.fn(),
      findUnique: jest.fn(),
      findMany: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
    member: {
      create: jest.fn(),
      findUnique: jest.fn(),
      findMany: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
    project: {
      create: jest.fn(),
      findUnique: jest.fn(),
      findMany: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
    investment: {
      create: jest.fn(),
      findUnique: jest.fn(),
      findMany: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
    $transaction: jest.fn(),
  },
  prismaManager: {
    initialize: jest.fn(),
    disconnect: jest.fn(),
    isHealthy: jest.fn().mockReturnValue(true),
  },
  executeTransaction: jest.fn(),
}))

// Mock external services
jest.mock('@/lib/verification', () => ({
  verifyIdentity: jest.fn(),
  sendSMS: jest.fn(),
  verifySMS: jest.fn(),
}))

jest.mock('@/lib/paymentGateway', () => ({
  createVirtualAccount: jest.fn(),
  checkPaymentStatus: jest.fn(),
  processPayment: jest.fn(),
}))

jest.mock('@/lib/notificationService', () => ({
  sendEmail: jest.fn(),
  sendSMS: jest.fn(),
  sendNotification: jest.fn(),
}))

// Global test utilities
global.mockUser = {
  id: 'test-user-id',
  email: 'test@example.com',
  phoneNumber: '010-1234-5678',
  isVerified: true,
  isActive: true,
}

global.mockMember = {
  id: 'test-member-id',
  userId: 'test-user-id',
  memberNumber: 'M000001',
  name: '테스트 사용자',
  residentNumberEncrypted: 'encrypted-resident-number',
  status: 'ACTIVE',
}

global.mockProject = {
  id: 'test-project-id',
  name: '테스트 태양광 프로젝트',
  description: '테스트용 프로젝트입니다',
  location: '서울시 강남구',
  capacity: 1000,
  expectedReturn: 5.5,
  minInvestment: 1000000,
  maxInvestment: 10000000,
  status: 'RECRUITING',
}

// Cleanup after each test
afterEach(() => {
  jest.clearAllMocks()
})