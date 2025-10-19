/**
 * Investment-related Data Transfer Objects
 * Used for communication between use cases and external layers
 */

import { Money, UserId, ProjectId, InvestmentId, InvestmentType } from '@/domain/value-objects';

// Create Investment DTOs
export class CreateInvestmentRequest {
  constructor(
    public readonly userId: UserId,
    public readonly projectId: ProjectId,
    public readonly amount: Money,
    public readonly type: InvestmentType,
    public readonly paymentMethod?: string,
    public readonly callbackUrl?: string
  ) {}
}

export class CreateInvestmentResponse {
  constructor(
    public readonly investmentId: string,
    public readonly status: string,
    public readonly amount: number,
    public readonly expectedReturn: number,
    public readonly createdAt: Date,
    public readonly paymentInfo?: {
      paymentId: string;
      virtualAccountNumber?: string;
      bankCode?: string;
      bankName?: string;
      expiryDate?: Date;
    }
  ) {}
}

// Get User Investments DTOs
export class GetUserInvestmentsRequest {
  constructor(
    public readonly userId: UserId,
    public readonly page: number = 1,
    public readonly limit: number = 10,
    public readonly status?: string,
    public readonly type?: string,
    public readonly projectId?: ProjectId,
    public readonly startDate?: Date,
    public readonly endDate?: Date,
    public readonly sortBy?: 'createdAt' | 'amount' | 'status',
    public readonly sortOrder?: 'asc' | 'desc'
  ) {}
}

export class InvestmentSummaryDto {
  constructor(
    public readonly id: string,
    public readonly projectId: string,
    public readonly projectName: string,
    public readonly amount: number,
    public readonly type: string,
    public readonly status: string,
    public readonly expectedReturn: number,
    public readonly createdAt: Date,
    public readonly approvedAt?: Date,
    public readonly completedAt?: Date
  ) {}
}

export class GetUserInvestmentsResponse {
  constructor(
    public readonly investments: InvestmentSummaryDto[],
    public readonly page: number,
    public readonly limit: number,
    public readonly total: number
  ) {}
}

// Investment Status Update DTOs
export class UpdateInvestmentStatusRequest {
  constructor(
    public readonly investmentId: InvestmentId,
    public readonly status: string,
    public readonly reason?: string,
    public readonly updatedBy?: UserId
  ) {}
}

export class UpdateInvestmentStatusResponse {
  constructor(
    public readonly id: string,
    public readonly status: string,
    public readonly updatedAt?: Date
  ) {}
}

// Get Investment By ID DTOs
export class GetInvestmentByIdRequest {
  constructor(
    public readonly investmentId: InvestmentId
  ) {}
}

export class GetInvestmentByIdResponse {
  constructor(
    public readonly id: string,
    public readonly userId: string,
    public readonly projectId: string,
    public readonly amount: number,
    public readonly type: string,
    public readonly status: string,
    public readonly expectedReturn: number,
    public readonly createdAt: Date,
    public readonly approvedAt?: Date
  ) {}
}

// Investment Analytics DTOs
export interface InvestmentAnalyticsRequest {
  userId?: UserId;
  projectId?: ProjectId;
  startDate?: Date;
  endDate?: Date;
  groupBy?: 'day' | 'week' | 'month' | 'year';
}

export interface InvestmentAnalyticsResponse {
  totalInvestments: number;
  totalAmount: number;
  averageAmount: number;
  investmentsByStatus: Record<string, number>;
  investmentsByType: Record<string, number>;
  monthlyTrends: Array<{
    period: string;
    count: number;
    amount: number;
  }>;
}