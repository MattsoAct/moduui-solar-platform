/**
 * Get User Investments Use Case
 * Handles the business logic for retrieving user's investment history
 */

import { UseCase, Result, Success, Failure } from '@/shared/types/common';
import { DomainError } from '@/shared/types/errors';
import { Investment } from '@/domain/entities/Investment';
import { Project } from '@/domain/entities/Project';
import { InvestmentStatus, InvestmentType } from '@/domain/value-objects';
import { UserRepository, ProjectRepository, InvestmentRepository } from '@/domain/interfaces/repositories';
import { GetUserInvestmentsRequest, GetUserInvestmentsResponse, InvestmentSummaryDto } from '@/application/dto';

export class GetUserInvestmentsUseCase implements UseCase<GetUserInvestmentsRequest, GetUserInvestmentsResponse> {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly projectRepository: ProjectRepository,
    private readonly investmentRepository: InvestmentRepository
  ) {}

  public async execute(request: GetUserInvestmentsRequest): Promise<Result<GetUserInvestmentsResponse>> {
    try {
      // 1. Validate input
      const validationResult = this.validateRequest(request);
      if (!validationResult.isValid) {
        return new Failure(new DomainError('VALIDATION_ERROR', validationResult.errors.join(', ')));
      }

      // 2. Verify user exists
      const user = await this.userRepository.findById(request.userId);
      if (!user) {
        return new Failure(new DomainError('USER_NOT_FOUND', 'User not found'));
      }

      // 3. Get user's investments with filters
      let investments = await this.investmentRepository.findByUserId(request.userId);

      // 4. Apply filters
      investments = this.applyFilters(investments, request);

      // 5. Apply sorting
      investments = this.applySorting(investments, request);

      // 6. Calculate pagination
      const totalCount = investments.length;
      const limit = request.limit || 20;
      const offset = request.offset || 0;
      const paginatedInvestments = investments.slice(offset, offset + limit);

      // 7. Get project information for each investment
      const projectMap = new Map<string, Project>();
      const uniqueProjectIds = [...new Set(paginatedInvestments.map(inv => inv.getProjectId().value))];
      
      for (const projectId of uniqueProjectIds) {
        try {
          const project = await this.projectRepository.findById(inv => inv.value === projectId);
          if (project) {
            projectMap.set(projectId, project);
          }
        } catch (error) {
          console.warn(`Failed to load project ${projectId}:`, error);
        }
      }

      // 8. Convert to DTOs
      const investmentDtos: InvestmentSummaryDto[] = paginatedInvestments.map(investment => {
        const project = projectMap.get(investment.getProjectId().value);
        const expectedReturn = this.calculateExpectedReturn(investment, project);

        return {
          id: investment.getId().value,
          projectId: investment.getProjectId().value,
          projectName: project?.getName() || 'Unknown Project',
          amount: investment.getAmount().value,
          type: investment.getType().value,
          status: investment.getStatus().value,
          expectedReturn: expectedReturn,
          createdAt: investment.getCreatedAt(),
          approvedAt: investment.getApprovedAt(),
          completedAt: investment.getCompletedAt()
        };
      });

      // 9. Calculate totals
      const totalAmount = investments.reduce((sum, inv) => sum + inv.getAmount().value, 0);

      // 10. Build response
      const response: GetUserInvestmentsResponse = {
        investments: investmentDtos,
        totalCount: totalCount,
        totalAmount: totalAmount,
        pagination: {
          limit: limit,
          offset: offset,
          hasMore: offset + limit < totalCount
        }
      };

      return new Success(response);

    } catch (error) {
      console.error('GetUserInvestmentsUseCase error:', error);
      return new Failure(new DomainError('INTERNAL_ERROR', 'An unexpected error occurred'));
    }
  }

  private validateRequest(request: GetUserInvestmentsRequest): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];

    // Validate required fields
    if (!request.userId) {
      errors.push('User ID is required');
    }

    // Validate pagination
    if (request.limit !== undefined && (request.limit < 1 || request.limit > 100)) {
      errors.push('Limit must be between 1 and 100');
    }

    if (request.offset !== undefined && request.offset < 0) {
      errors.push('Offset must be non-negative');
    }

    // Validate date range
    if (request.startDate && request.endDate && request.startDate > request.endDate) {
      errors.push('Start date must be before end date');
    }

    // Validate sort parameters
    if (request.sortBy && !['createdAt', 'amount', 'status'].includes(request.sortBy)) {
      errors.push('Sort by must be one of: createdAt, amount, status');
    }

    if (request.sortOrder && !['asc', 'desc'].includes(request.sortOrder)) {
      errors.push('Sort order must be either asc or desc');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  private applyFilters(investments: Investment[], request: GetUserInvestmentsRequest): Investment[] {
    let filtered = investments;

    // Filter by status
    if (request.status) {
      filtered = filtered.filter(inv => inv.getStatus().value === request.status);
    }

    // Filter by type
    if (request.type) {
      filtered = filtered.filter(inv => inv.getType().value === request.type);
    }

    // Filter by project
    if (request.projectId) {
      filtered = filtered.filter(inv => inv.getProjectId().equals(request.projectId!));
    }

    // Filter by date range
    if (request.startDate) {
      filtered = filtered.filter(inv => inv.getCreatedAt() >= request.startDate!);
    }

    if (request.endDate) {
      filtered = filtered.filter(inv => inv.getCreatedAt() <= request.endDate!);
    }

    return filtered;
  }

  private applySorting(investments: Investment[], request: GetUserInvestmentsRequest): Investment[] {
    const sortBy = request.sortBy || 'createdAt';
    const sortOrder = request.sortOrder || 'desc';

    return investments.sort((a, b) => {
      let comparison = 0;

      switch (sortBy) {
        case 'createdAt':
          comparison = a.getCreatedAt().getTime() - b.getCreatedAt().getTime();
          break;
        case 'amount':
          comparison = a.getAmount().value - b.getAmount().value;
          break;
        case 'status':
          comparison = a.getStatus().value.localeCompare(b.getStatus().value);
          break;
        default:
          comparison = a.getCreatedAt().getTime() - b.getCreatedAt().getTime();
      }

      return sortOrder === 'asc' ? comparison : -comparison;
    });
  }

  private calculateExpectedReturn(investment: Investment, project?: Project): number {
    if (!project) {
      return 0;
    }

    try {
      // Use project's expected return rate for calculation
      const expectedReturnRate = project.getExpectedReturnRate();
      const investmentAmount = investment.getAmount().value;
      
      // Calculate annual expected return
      return Math.round(investmentAmount * expectedReturnRate);
    } catch (error) {
      console.warn('Failed to calculate expected return:', error);
      return 0;
    }
  }
}