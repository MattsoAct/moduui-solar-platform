/**
 * Project-related Data Transfer Objects
 * Used for communication between use cases and external layers
 */

import { ProjectId, Money } from '@/domain/value-objects';

// Get Projects DTOs
export interface GetProjectsRequest {
  status?: string;
  location?: string;
  minCapacity?: number;
  maxCapacity?: number;
  minFundingProgress?: number;
  maxFundingProgress?: number;
  availableForInvestment?: boolean;
  limit?: number;
  offset?: number;
  sortBy?: 'createdAt' | 'name' | 'capacity' | 'fundingProgress';
  sortOrder?: 'asc' | 'desc';
}

export interface ProjectSummaryDto {
  id: string;
  name: string;
  description: string;
  location: string;
  capacity: number;
  targetAmount: number;
  currentAmount: number;
  fundingProgress: number;
  status: string;
  expectedReturnRate: number;
  startDate: Date;
  endDate: Date;
  canAcceptInvestments: boolean;
  remainingAmount: number;
  investorCount: number;
  createdAt: Date;
}

export interface GetProjectsResponse {
  projects: ProjectSummaryDto[];
  totalCount: number;
  pagination: {
    limit: number;
    offset: number;
    hasMore: boolean;
  };
}

// Get Project Details DTOs
export interface GetProjectDetailsRequest {
  projectId: ProjectId;
  includeInvestments?: boolean;
  includeAnalytics?: boolean;
}

export interface ProjectDetailsDto {
  id: string;
  name: string;
  description: string;
  location: string;
  capacity: number;
  targetAmount: number;
  currentAmount: number;
  fundingProgress: number;
  status: string;
  expectedReturnRate: number;
  startDate: Date;
  endDate: Date;
  createdAt: Date;
  updatedAt: Date;
  completedAt?: Date;
  
  // Investment information
  canAcceptInvestments: boolean;
  remainingAmount: number;
  minimumInvestment: number;
  maximumInvestment: number;
  
  // Analytics
  investorCount: number;
  averageInvestmentAmount: number;
  totalDividendsPaid: number;
  
  // Energy generation estimates
  expectedAnnualGeneration: number;
  expectedAnnualRevenue: number;
  
  // Recent investments (if requested)
  recentInvestments?: Array<{
    amount: number;
    type: string;
    investedAt: Date;
  }>;
}

export interface GetProjectDetailsResponse {
  project: ProjectDetailsDto;
}

// Project Analytics DTOs
export interface GetProjectAnalyticsRequest {
  projectId?: ProjectId;
  status?: string;
  location?: string;
  startDate?: Date;
  endDate?: Date;
  groupBy?: 'day' | 'week' | 'month' | 'year';
}

export interface ProjectAnalyticsResponse {
  totalProjects: number;
  totalCapacity: number;
  totalTargetAmount: number;
  totalCurrentAmount: number;
  averageFundingProgress: number;
  projectsByStatus: Record<string, number>;
  projectsByLocation: Record<string, number>;
  fundingTrends: Array<{
    period: string;
    projectsCreated: number;
    totalFunding: number;
    averageFunding: number;
  }>;
  topPerformingProjects: Array<{
    id: string;
    name: string;
    fundingProgress: number;
    investorCount: number;
  }>;
}

// Create Project DTOs (for admin use)
export interface CreateProjectRequest {
  name: string;
  description: string;
  location: string;
  capacity: number;
  targetAmount: Money;
  expectedReturnRate: number;
  startDate: Date;
  endDate: Date;
  minimumInvestment?: Money;
  maximumInvestment?: Money;
}

export interface CreateProjectResponse {
  projectId: ProjectId;
  name: string;
  status: string;
  createdAt: Date;
}

// Update Project Status DTOs
export interface UpdateProjectStatusRequest {
  projectId: ProjectId;
  newStatus: string;
  reason?: string;
  updatedBy: string;
}

export interface UpdateProjectStatusResponse {
  projectId: ProjectId;
  previousStatus: string;
  newStatus: string;
  updatedAt: Date;
}