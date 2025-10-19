import React, { ReactElement } from 'react'
import { render, RenderOptions } from '@testing-library/react'
import { AuthProvider } from '@/contexts/AuthContext'

// Mock providers for testing
const MockAuthProvider = ({ children }: { children: React.ReactNode }) => {
  const mockAuthValue = {
    user: null,
    token: null,
    login: jest.fn(),
    logout: jest.fn(),
    register: jest.fn(),
    loading: false,
    isAuthenticated: false
  }

  return (
    <AuthProvider value={mockAuthValue}>
      {children}
    </AuthProvider>
  )
}

const AllTheProviders = ({ children }: { children: React.ReactNode }) => {
  return (
    <MockAuthProvider>
      {children}
    </MockAuthProvider>
  )
}

const customRender = (
  ui: ReactElement,
  options?: Omit<RenderOptions, 'wrapper'>
) => render(ui, { wrapper: AllTheProviders, ...options })

export * from '@testing-library/react'
export { customRender as render }

// Test data factories
export const createMockUser = (overrides = {}) => ({
  id: 'user-123',
  email: 'test@example.com',
  phoneNumber: '010-1234-5678',
  isVerified: true,
  isActive: true,
  createdAt: new Date('2024-01-01'),
  updatedAt: new Date('2024-01-01'),
  ...overrides
})

export const createMockMember = (overrides = {}) => ({
  id: 'member-123',
  userId: 'user-123',
  memberNumber: 'M202401001',
  name: '홍길동',
  residentNumberEncrypted: 'encrypted-resident-number',
  address: {
    street: '서울시 강남구 테헤란로 123',
    city: '서울시',
    zipCode: '06142'
  },
  bankAccount: {
    bankCode: '004',
    accountNumber: '123456789012',
    accountHolder: '홍길동'
  },
  memberGrade: 'REGULAR',
  joinDate: new Date('2024-01-15'),
  status: 'ACTIVE',
  referrerId: null,
  referralCode: 'REF123456',
  createdAt: new Date('2024-01-15'),
  updatedAt: new Date('2024-01-15'),
  ...overrides
})

export const createMockProject = (overrides = {}) => ({
  id: 'project-123',
  name: '안산 태양광 발전소 A',
  description: '경기도 안산시에 위치한 1MW 규모의 태양광 발전소입니다.',
  location: '경기도 안산시',
  capacity: 1000,
  targetAmount: 1000000000,
  currentAmount: 650000000,
  expectedReturn: 0.06,
  status: 'RECRUITING',
  startDate: new Date('2024-03-01'),
  endDate: new Date('2024-12-31'),
  images: ['image1.jpg', 'image2.jpg'],
  documents: ['document1.pdf'],
  minInvestment: 1000000,
  maxInvestment: 50000000,
  createdAt: new Date('2024-01-01'),
  updatedAt: new Date('2024-01-01'),
  ...overrides
})

export const createMockInvestment = (overrides = {}) => ({
  id: 'investment-123',
  memberId: 'member-123',
  projectId: 'project-123',
  contributionAmount: 5000000,
  loanAmount: 10000000,
  totalAmount: 15000000,
  status: 'ACTIVE',
  investmentDate: new Date('2024-02-01'),
  approvalDate: new Date('2024-02-02'),
  createdAt: new Date('2024-02-01'),
  updatedAt: new Date('2024-02-02'),
  ...overrides
})

export const createMockDividend = (overrides = {}) => ({
  id: 'dividend-123',
  investmentId: 'investment-123',
  amount: 150000,
  paymentDate: new Date('2024-03-15'),
  status: 'PAID',
  period: {
    start: new Date('2024-02-01'),
    end: new Date('2024-02-29')
  },
  createdAt: new Date('2024-03-15'),
  updatedAt: new Date('2024-03-15'),
  ...overrides
})

// Mock API responses
export const createMockApiResponse = (data: any, success = true) => ({
  success,
  data,
  timestamp: new Date().toISOString(),
  ...(success ? {} : { error: { code: 'TEST_ERROR', message: 'Test error' } })
})

// Test utilities
export const waitForLoadingToFinish = () => 
  new Promise(resolve => setTimeout(resolve, 0))

export const mockFetch = (response: any, ok = true) => {
  global.fetch = jest.fn(() =>
    Promise.resolve({
      ok,
      status: ok ? 200 : 400,
      json: () => Promise.resolve(response),
      text: () => Promise.resolve(JSON.stringify(response))
    })
  ) as jest.Mock
}

export const mockLocalStorage = () => {
  const store: { [key: string]: string } = {}
  
  Object.defineProperty(window, 'localStorage', {
    value: {
      getItem: jest.fn((key: string) => store[key] || null),
      setItem: jest.fn((key: string, value: string) => {
        store[key] = value
      }),
      removeItem: jest.fn((key: string) => {
        delete store[key]
      }),
      clear: jest.fn(() => {
        Object.keys(store).forEach(key => delete store[key])
      })
    },
    writable: true
  })
}

// Custom matchers
expect.extend({
  toBeWithinRange(received: number, floor: number, ceiling: number) {
    const pass = received >= floor && received <= ceiling
    if (pass) {
      return {
        message: () =>
          `expected ${received} not to be within range ${floor} - ${ceiling}`,
        pass: true,
      }
    } else {
      return {
        message: () =>
          `expected ${received} to be within range ${floor} - ${ceiling}`,
        pass: false,
      }
    }
  },
})

declare global {
  namespace jest {
    interface Matchers<R> {
      toBeWithinRange(floor: number, ceiling: number): R
    }
  }
}