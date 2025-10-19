// Core types for the citizen solar investment platform

import { Project } from '@prisma/client'


import { DividendPayment } from '@prisma/client'


import { Investment } from '@prisma/client'


import { Member } from '@prisma/client'

// Re-export Prisma types for convenience
export type {
  User,
  Member,
  Project,
  Investment,
  VirtualAccount,
  DividendPayment,
  Document,
  Voting,
  Vote,
  Campaign,
  CampaignActivity,
  UserSession,
  VerificationCode,
  AssemblyNotice,
  AuditLog,
  // Enums
  VerificationCodeType,
  MemberGrade,
  MemberStatus,
  ProjectStatus,
  InvestmentStatus,
  DividendPaymentStatus,
  DocumentType,
  VotingStatus,
  AssemblyNoticeType,
  NoticeStatus,
  CampaignType,
  CampaignStatus,
  CampaignActivityType,
  ActivityStatus,
} from '@prisma/client'

// Additional utility types
export interface Address {
  street: string
  city: string
  zipCode: string
  detail?: string
}

export interface BankAccountInfo {
  bankCode: string
  accountNumber: string
  accountHolder: string
}

export interface ProjectAddress {
  street: string
  city: string
  zipCode: string
  coordinates?: {
    lat: number
    lng: number
  }
}

// API Response types
export interface ApiResponse<T = any> {
  success: boolean
  data?: T
  error?: {
    code: string
    message: string
    details?: any
  }
  timestamp: Date
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
}

// Form types
export interface UserRegistrationData {
  email: string
  password: string
  phoneNumber: string
  name: string
  residentNumber: string
  address: Address
  bankAccount: BankAccountInfo
}

export interface LoginCredentials {
  email: string
  password: string
}

export interface InvestmentApplicationData {
  projectId: string
  investmentAmount: number
  bankAccount: BankAccountInfo
  address: Address
  email: string
  agreementSignature: string
}

// Dashboard types
export interface MemberDashboardData {
  member: Member
  totalInvestment: number
  totalDividends: number
  activeInvestments: number
  recentInvestments: Investment[]
  recentDividends: DividendPayment[]
}

export interface ProjectWithStats extends Omit<Project, 'targetAmount' | 'currentAmount'> {
  targetAmount: number
  currentAmount: number
  fundingProgress: number
  investorCount: number
  estimatedMonthlyReturn: number
  averageInvestment?: number
  recentInvestments?: {
    id: string
    amount: number
    date: Date
    memberName: string
  }[]
}

// Voting types
export interface VotingOption {
  id: string
  text: string
  description?: string
}

export interface VotingResults {
  totalVotes: number
  results: {
    optionId: string
    votes: number
    percentage: number
  }[]
}

// Campaign types
export interface CampaignReward {
  points: number
  description: string
  type: 'badge' | 'discount' | 'cash' | 'other'
}

// Error types
export enum ErrorCode {
  VALIDATION_ERROR = 'VALIDATION_ERROR',
  AUTHENTICATION_ERROR = 'AUTHENTICATION_ERROR',
  AUTHORIZATION_ERROR = 'AUTHORIZATION_ERROR',
  BUSINESS_LOGIC_ERROR = 'BUSINESS_LOGIC_ERROR',
  EXTERNAL_SERVICE_ERROR = 'EXTERNAL_SERVICE_ERROR',
  SYSTEM_ERROR = 'SYSTEM_ERROR',
}

export interface AppError {
  code: ErrorCode
  message: string
  details?: any
  timestamp: Date
  requestId?: string
}

export interface ApiResponse<T = any> {
  success: boolean
  data?: T
  error?: {
    code: string
    message: string
    details?: any
  }
  timestamp: Date
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
}