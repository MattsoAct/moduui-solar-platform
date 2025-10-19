import { UserRepository, InvestmentRepository } from '../../domain/interfaces/repositories';
import { Result, Success, Failure } from '../../shared/types/common';
import { GetDashboardSummaryRequest, GetDashboardSummaryResponse } from '../dto/dashboard.dto';
// Note: API caching removed during clean architecture refactoring

/**
 * GetDashboardSummaryUseCase (Optimized)
 * Retrieves dashboard summary information for a user with caching and parallel execution
 */
export class GetDashboardSummaryUseCase {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly investmentRepository: InvestmentRepository
  ) {}

  async execute(request: GetDashboardSummaryRequest): Promise<Result<GetDashboardSummaryResponse>> {
    try {
      const cacheKey = `dashboard:summary:${request.userId.value}`;
      
      // Cache removed during clean architecture refactoring
      const result = await (async () => {
          // Parallel execution for better performance
          const [user, investments, totalInvestmentAmount] = await Promise.all([
            this.userRepository.findById(request.userId),
            this.investmentRepository.findByUserId(request.userId),
            this.investmentRepository.getTotalInvestmentByUser(request.userId)
          ]);

          if (!user) {
            throw new Error('User not found');
          }

          // Calculate statistics efficiently
          const activeInvestments = investments.filter(inv => inv.getStatus().isActive()).length;

          // Get recent investments (last 5) - already sorted by repository
          const recentInvestments = investments
            .slice(0, 5)
            .map(investment => ({
              id: investment.getId().value,
              projectId: investment.getProjectId().value,
              projectName: 'Project Name', // Would be fetched from project repository
              amount: investment.getAmount().value,
              status: investment.getStatus().value,
              investmentDate: investment.getCreatedAt(),
              expectedMonthlyReturn: investment.getExpectedReturn()?.value || 0
            }));

          // Create response
          return new GetDashboardSummaryResponse(
            {
              id: user.getId().value,
              email: user.getEmail().value,
              isVerified: user.getVerificationStatus().isVerified(),
              member: null // Would include member info if available
            },
            {
              totalInvestmentAmount,
              totalDividends: 0, // Would be calculated from dividend payments
              activeInvestments,
              totalDocuments: 0 // Would be calculated from document repository
            },
            recentInvestments,
            [] // Recent dividends would be fetched from dividend repository
          );
        },
        3 * 60 * 1000 // 3 minutes cache
      );

      return new Success(result);

    } catch (error) {
      console.error('Error in GetDashboardSummaryUseCase:', error);
      return new Failure(error as Error);
    }
  }

  /**
   * Invalidate dashboard cache for user
   */
  invalidateCache(userId: string): void {
    // Cache invalidation removed during clean architecture refactoring
  }
}