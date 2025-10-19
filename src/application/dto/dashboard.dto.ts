/**
 * Dashboard-related Data Transfer Objects
 * Used for communication between use cases and external layers
 */

import { UserId } from '@/domain/value-objects';

// Dashboard Summary DTOs
export class GetDashboardSummaryRequest {
  constructor(
    public readonly userId: UserId
  ) {}
}

export class DashboardStatsDto {
  constructor(
    public readonly totalInvestmentAmount: number,
    public readonly totalDividends: number,
    public readonly activeInvestments: number,
    public readonly totalDocuments: number
  ) {}
}

export class RecentInvestmentDto {
  constructor(
    public readonly id: string,
    public readonly projectId: string,
    public readonly projectName: string,
    public readonly amount: number,
    public readonly status: string,
    public readonly investmentDate: Date,
    public readonly expectedMonthlyReturn: number
  ) {}
}

export class RecentDividendDto {
  constructor(
    public readonly id: string,
    public readonly projectName: string,
    public readonly amount: number,
    public readonly paymentDate: Date,
    public readonly status: string
  ) {}
}

export class UserSummaryDto {
  constructor(
    public readonly id: string,
    public readonly email: string,
    public readonly isVerified: boolean,
    public readonly member: MemberSummaryDto | null
  ) {}
}

export class MemberSummaryDto {
  constructor(
    public readonly id: string,
    public readonly memberNumber: string,
    public readonly name: string,
    public readonly status: string,
    public readonly joinDate: Date
  ) {}
}

export class GetDashboardSummaryResponse {
  constructor(
    public readonly user: UserSummaryDto,
    public readonly stats: DashboardStatsDto,
    public readonly recentInvestments: RecentInvestmentDto[],
    public readonly recentDividends: RecentDividendDto[]
  ) {}
}

// User Profile DTOs
export class GetUserProfileRequest {
  constructor(
    public readonly userId: UserId
  ) {}
}

export class UserProfileDto {
  constructor(
    public readonly id: string,
    public readonly email: string,
    public readonly phoneNumber?: string,
    public readonly isVerified: boolean,
    public readonly createdAt: Date,
    public readonly member?: MemberProfileDto
  ) {}
}

export class MemberProfileDto {
  constructor(
    public readonly id: string,
    public readonly memberNumber: string,
    public readonly name: string,
    public readonly address?: AddressDto,
    public readonly bankAccount?: BankAccountDto,
    public readonly memberGrade: string,
    public readonly joinDate: Date,
    public readonly status: string
  ) {}
}

export class AddressDto {
  constructor(
    public readonly street: string,
    public readonly city: string,
    public readonly zipCode: string
  ) {}
}

export class BankAccountDto {
  constructor(
    public readonly bankName: string,
    public readonly accountNumber: string,
    public readonly accountHolder: string
  ) {}
}

export class GetUserProfileResponse {
  constructor(
    public readonly user: UserProfileDto
  ) {}
}

// Update Profile DTOs
export class UpdateUserProfileRequest {
  constructor(
    public readonly userId: UserId,
    public readonly email?: string,
    public readonly phoneNumber?: string,
    public readonly address?: AddressDto,
    public readonly bankAccount?: BankAccountDto,
    public readonly currentPassword?: string,
    public readonly newPassword?: string
  ) {}
}

export class UpdateUserProfileResponse {
  constructor(
    public readonly user: UserProfileDto,
    public readonly message: string
  ) {}
}

// Dividend History DTOs
export class GetDividendHistoryRequest {
  constructor(
    public readonly userId: UserId,
    public readonly page: number = 1,
    public readonly limit: number = 10,
    public readonly year?: string,
    public readonly month?: string,
    public readonly status?: string
  ) {}
}

export class DividendPaymentDto {
  constructor(
    public readonly id: string,
    public readonly amount: number,
    public readonly taxAmount: number,
    public readonly netAmount: number,
    public readonly paymentDate: Date,
    public readonly status: string,
    public readonly bankTransactionId?: string,
    public readonly project: ProjectSummaryDto,
    public readonly investment: InvestmentSummaryDto,
    public readonly createdAt: Date
  ) {}
}

export class ProjectSummaryDto {
  constructor(
    public readonly id: string,
    public readonly name: string,
    public readonly location: string,
    public readonly capacityKw: number
  ) {}
}

export class InvestmentSummaryDto {
  constructor(
    public readonly id: string,
    public readonly totalAmount: number,
    public readonly investmentDate: Date
  ) {}
}

export class YearlyDividendStatsDto {
  constructor(
    public readonly year: string,
    public readonly total: number,
    public readonly tax: number,
    public readonly net: number
  ) {}
}

export class GetDividendHistoryResponse {
  constructor(
    public readonly dividends: DividendPaymentDto[],
    public readonly yearlyTotals: Record<string, YearlyDividendStatsDto>,
    public readonly page: number,
    public readonly limit: number,
    public readonly totalCount: number
  ) {}
}