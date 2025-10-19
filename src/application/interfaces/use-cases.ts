/**
 * Application layer use case interfaces
 * These interfaces define the contracts for all use cases in the system
 */

import { UseCase } from '@/shared/types/common';

// Authentication Use Cases
export interface RegisterUserRequest {
  email: string;
  password: string;
  name: string;
  phoneNumber: string;
}

export interface RegisterUserResponse {
  userId: string;
  verificationRequired: boolean;
}

export interface LoginUserRequest {
  email: string;
  password: string;
}

export interface LoginUserResponse {
  userId: string;
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

export interface RegisterUserUseCase extends UseCase<RegisterUserRequest, RegisterUserResponse> {}
export interface LoginUserUseCase extends UseCase<LoginUserRequest, LoginUserResponse> {}

// Investment Use Cases
export interface CreateInvestmentRequest {
  userId: string;
  projectId: string;
  amount: number;
  investmentType: 'CONTRIBUTION' | 'MEMBER_LOAN';
}

export interface CreateInvestmentResponse {
  investmentId: string;
  paymentRequired: boolean;
  virtualAccountInfo?: {
    accountNumber: string;
    bankCode: string;
    bankName: string;
    expiryDate: Date;
  };
}

export interface GetUserInvestmentsRequest {
  userId: string;
  page?: number;
  limit?: number;
  status?: string;
}

export interface GetUserInvestmentsResponse {
  investments: Array<{
    investmentId: string;
    projectId: string;
    projectName: string;
    amount: number;
    investmentType: string;
    status: string;
    createdAt: Date;
    expectedReturn?: number;
  }>;
  totalCount: number;
  currentPage: number;
  totalPages: number;
}

export interface CreateInvestmentUseCase extends UseCase<CreateInvestmentRequest, CreateInvestmentResponse> {}
export interface GetUserInvestmentsUseCase extends UseCase<GetUserInvestmentsRequest, GetUserInvestmentsResponse> {}

// Project Use Cases
export interface GetProjectsRequest {
  page?: number;
  limit?: number;
  status?: string;
  type?: string;
}

export interface GetProjectsResponse {
  projects: Array<{
    projectId: string;
    name: string;
    description: string;
    type: string;
    status: string;
    targetAmount: number;
    currentAmount: number;
    expectedReturn: number;
    startDate: Date;
    endDate: Date;
  }>;
  totalCount: number;
  currentPage: number;
  totalPages: number;
}

export interface GetProjectDetailsRequest {
  projectId: string;
  userId?: string;
}

export interface GetProjectDetailsResponse {
  projectId: string;
  name: string;
  description: string;
  type: string;
  status: string;
  targetAmount: number;
  currentAmount: number;
  expectedReturn: number;
  startDate: Date;
  endDate: Date;
  location: string;
  capacity: number;
  userCanInvest: boolean;
  userInvestmentAmount?: number;
}

export interface GetProjectsUseCase extends UseCase<GetProjectsRequest, GetProjectsResponse> {}
export interface GetProjectDetailsUseCase extends UseCase<GetProjectDetailsRequest, GetProjectDetailsResponse> {}

// Dividend Use Cases
export interface ProcessDividendRequest {
  projectId: string;
  period: string;
  totalProfit: number;
}

export interface ProcessDividendResponse {
  dividendId: string;
  totalDistributed: number;
  recipientCount: number;
  processedAt: Date;
}

export interface GetUserDividendsRequest {
  userId: string;
  page?: number;
  limit?: number;
  year?: number;
}

export interface GetUserDividendsResponse {
  dividends: Array<{
    dividendId: string;
    projectId: string;
    projectName: string;
    amount: number;
    period: string;
    distributedAt: Date;
    investmentAmount: number;
  }>;
  totalAmount: number;
  totalCount: number;
  currentPage: number;
  totalPages: number;
}

export interface ProcessDividendUseCase extends UseCase<ProcessDividendRequest, ProcessDividendResponse> {}
export interface GetUserDividendsUseCase extends UseCase<GetUserDividendsRequest, GetUserDividendsResponse> {}

// Verification Use Cases
export interface InitiateVerificationRequest {
  userId: string;
  type: 'IDENTITY' | 'PHONE' | 'EMAIL';
  data: Record<string, any>;
}

export interface InitiateVerificationResponse {
  verificationId: string;
  status: string;
  nextStep?: string;
}

export interface ConfirmVerificationRequest {
  verificationId: string;
  code: string;
}

export interface ConfirmVerificationResponse {
  verified: boolean;
  userId: string;
  verificationType: string;
}

export interface InitiateVerificationUseCase extends UseCase<InitiateVerificationRequest, InitiateVerificationResponse> {}
export interface ConfirmVerificationUseCase extends UseCase<ConfirmVerificationRequest, ConfirmVerificationResponse> {}