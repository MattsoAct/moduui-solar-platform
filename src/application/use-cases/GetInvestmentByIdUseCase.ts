import { InvestmentRepository } from '../../domain/interfaces/repositories';
import { InvestmentId } from '../../domain/value-objects';
import { Result, Success, Failure } from '../../shared/types/common';
import { GetInvestmentByIdRequest, GetInvestmentByIdResponse } from '../dto/investment.dto';

/**
 * GetInvestmentByIdUseCase
 * Retrieves a specific investment by its ID
 */
export class GetInvestmentByIdUseCase {
  constructor(
    private readonly investmentRepository: InvestmentRepository
  ) {}

  async execute(request: GetInvestmentByIdRequest): Promise<Result<GetInvestmentByIdResponse>> {
    try {
      // Find investment by ID
      const investment = await this.investmentRepository.findById(request.investmentId);

      if (!investment) {
        return new Failure(new Error('Investment not found'));
      }

      // Create response
      const response = new GetInvestmentByIdResponse(
        investment.getId().value,
        investment.getUserId().value,
        investment.getProjectId().value,
        investment.getAmount().value,
        investment.getType().value,
        investment.getStatus().value,
        investment.getExpectedReturn()?.value || 0,
        investment.getCreatedAt(),
        investment.getApprovedAt()
      );

      return new Success(response);

    } catch (error) {
      console.error('Error in GetInvestmentByIdUseCase:', error);
      return new Failure(error as Error);
    }
  }
}