/**
 * User-related Data Transfer Objects
 * Used for communication between use cases and external layers
 */

import { UserId, Email, PhoneNumber } from '@/domain/value-objects';

// User Registration DTOs
export interface CreateUserRequest {
  email: Email;
  name: string;
  phoneNumber: PhoneNumber;
  password: string;
  agreeToTerms: boolean;
  agreeToPrivacy: boolean;
  agreeToMarketing?: boolean;
}

export interface CreateUserResponse {
  userId: UserId;
  email: string;
  name: string;
  phoneNumber: string;
  verificationStatus: string;
  createdAt: Date;
}

// User Profile DTOs
export interface GetUserProfileRequest {
  userId: UserId;
}

export interface UserProfileDto {
  id: string;
  email: string;
  name: string;
  phoneNumber: string;
  verificationStatus: string;
  investmentEligibility: {
    eligible: boolean;
    reasons: string[];
  };
  totalInvestments: number;
  totalInvestmentAmount: number;
  memberSince: Date;
  lastLoginAt?: Date;
}

export interface GetUserProfileResponse {
  user: UserProfileDto;
}

// User Verification DTOs
export interface InitiateUserVerificationRequest {
  userId: UserId;
  verificationType: 'IDENTITY' | 'PHONE' | 'EMAIL';
  data: Record<string, any>;
}

export interface InitiateUserVerificationResponse {
  verificationId: string;
  status: string;
  expiresAt?: Date;
  nextStep?: string;
}

export interface CompleteUserVerificationRequest {
  userId: UserId;
  verificationId: string;
  verificationCode?: string;
  additionalData?: Record<string, any>;
}

export interface CompleteUserVerificationResponse {
  userId: UserId;
  verificationStatus: string;
  verifiedAt?: Date;
  eligibilityUpdated: boolean;
}

// User Search DTOs
export interface SearchUsersRequest {
  query?: string;
  email?: string;
  phoneNumber?: string;
  verificationStatus?: string;
  registeredAfter?: Date;
  registeredBefore?: Date;
  limit?: number;
  offset?: number;
  sortBy?: 'createdAt' | 'name' | 'email';
  sortOrder?: 'asc' | 'desc';
}

export interface UserSummaryDto {
  id: string;
  email: string;
  name: string;
  phoneNumber: string;
  verificationStatus: string;
  totalInvestments: number;
  totalInvestmentAmount: number;
  createdAt: Date;
  lastLoginAt?: Date;
}

export interface SearchUsersResponse {
  users: UserSummaryDto[];
  totalCount: number;
  pagination: {
    limit: number;
    offset: number;
    hasMore: boolean;
  };
}

// User Statistics DTOs
export interface GetUserStatisticsRequest {
  userId: UserId;
  period?: 'week' | 'month' | 'quarter' | 'year';
}

export interface UserStatisticsResponse {
  userId: string;
  period: string;
  totalInvestments: number;
  totalInvestmentAmount: number;
  activeInvestments: number;
  expectedReturns: number;
  dividendsReceived: number;
  investmentsByType: Record<string, number>;
  monthlyInvestmentTrend: Array<{
    month: string;
    count: number;
    amount: number;
  }>;
}