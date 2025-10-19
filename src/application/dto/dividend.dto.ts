/**
 * Dividend-related Data Transfer Objects
 * Used for communication between use cases and external layers
 */

import { UserId, ProjectId, InvestmentId, Money } from '@/domain/value-objects';

// Process Dividend DTOs
export interface ProcessDividendRequest {
  projectId: ProjectId;
  dividendPeriod: {
    startDate: Date;
    endDate: Date;
  };
  totalDividendAmount: Money;
  dividendRate: number;
  paymentDate: Date;
  description?: string;
  processedBy: UserId;
}

export interface DividendCalculationDto {
  investmentId: string;
  userId: string;
  investmentAmount: number;
  dividendAmount: number;
  dividendRate: number;
  taxAmount?: number;
  netDividendAmount: number;
}

export interface ProcessDividendResponse {
  dividendId: string;
  projectId: string;
  totalDividendAmount: number;
  totalInvestments: number;
  totalInvestors: number;
  calculations: DividendCalculationDto[];
  processedAt: Date;
  paymentDate: Date;
  status: string;
}

// Get User Dividends DTOs
export interface GetUserDividendsRequest {
  userId: UserId;
  projectId?: ProjectId;
  startDate?: Date;
  endDate?: Date;
  status?: 'PENDING' | 'PAID' | 'FAILED';
  limit?: number;
  offset?: number;
  sortBy?: 'paymentDate' | 'amount' | 'createdAt';
  sortOrder?: 'asc' | 'desc';
}

export interface DividendSummaryDto {
  id: string;
  projectId: string;
  projectName: string;
  investmentId: string;
  investmentAmount: number;
  dividendAmount: number;
  dividendRate: number;
  taxAmount: number;
  netDividendAmount: number;
  paymentDate: Date;
  paidAt?: Date;
  status: string;
  period: {
    startDate: Date;
    endDate: Date;
  };
}

export interface GetUserDividendsResponse {
  dividends: DividendSummaryDto[];
  totalCount: number;
  totalDividendAmount: number;
  totalTaxAmount: number;
  totalNetAmount: number;
  pagination: {
    limit: number;
    offset: number;
    hasMore: boolean;
  };
}

// Dividend Analytics DTOs
export interface GetDividendAnalyticsRequest {
  userId?: UserId;
  projectId?: ProjectId;
  startDate?: Date;
  endDate?: Date;
  groupBy?: 'month' | 'quarter' | 'year';
}

export interface DividendAnalyticsResponse {
  totalDividends: number;
  totalDividendAmount: number;
  totalTaxAmount: number;
  totalNetAmount: number;
  averageDividendRate: number;
  dividendsByProject: Record<string, {
    projectName: string;
    count: number;
    amount: number;
    averageRate: number;
  }>;
  dividendTrends: Array<{
    period: string;
    count: number;
    amount: number;
    averageRate: number;
  }>;
  upcomingDividends: Array<{
    projectId: string;
    projectName: string;
    expectedAmount: number;
    paymentDate: Date;
  }>;
}

// Calculate Dividend DTOs
export interface CalculateDividendRequest {
  projectId: ProjectId;
  totalDividendAmount: Money;
  dividendPeriod: {
    startDate: Date;
    endDate: Date;
  };
  includeInactiveInvestments?: boolean;
}

export interface CalculateDividendResponse {
  projectId: string;
  totalDividendAmount: number;
  totalEligibleInvestments: number;
  totalEligibleAmount: number;
  averageDividendRate: number;
  calculations: DividendCalculationDto[];
  summary: {
    totalInvestors: number;
    totalDividendAmount: number;
    totalTaxAmount: number;
    totalNetAmount: number;
  };
}

// Dividend Payment DTOs
export interface ProcessDividendPaymentRequest {
  dividendId: string;
  paymentMethod: 'BANK_TRANSFER' | 'VIRTUAL_ACCOUNT';
  processedBy: UserId;
  notes?: string;
}

export interface DividendPaymentResultDto {
  dividendId: string;
  userId: string;
  amount: number;
  paymentId: string;
  status: 'SUCCESS' | 'FAILED' | 'PENDING';
  errorMessage?: string;
  processedAt: Date;
}

export interface ProcessDividendPaymentResponse {
  dividendId: string;
  totalPayments: number;
  successfulPayments: number;
  failedPayments: number;
  totalAmount: number;
  results: DividendPaymentResultDto[];
  processedAt: Date;
}