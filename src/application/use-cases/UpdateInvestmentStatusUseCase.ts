import { InvestmentRepository } from '../../domain/interfaces/repositories';
import { NotificationService } from '../interfaces/gateways';
import { InvestmentId, InvestmentStatus } from '../../domain/value-objects';
import { Result, Success, Failure } from '../../shared/types/common';
import { UpdateInvestmentStatusRequest, UpdateInvestmentStatusResponse } from '../dto/investment.dto';

/**
 * UpdateInvestmentStatusUseCase
 * Updates the status of an investment (typically used by admin)
 */
export class UpdateInvestmentStatusUseCase {
  constructor(
    private readonly investmentRepository: InvestmentRepository,
    private readonly notificationService: NotificationService
  ) {}

  async execute(request: UpdateInvestmentStatusRequest): Promise<Result<UpdateInvestmentStatusResponse>> {
    try {
      // Find investment
      const investment = await this.investmentRepository.findById(request.investmentId);

      if (!investment) {
        return new Failure(new Error('Investment not found'));
      }

      // Update status
      const newStatus = InvestmentStatus.fromString(request.status);
      investment.updateStatus(newStatus);

      // Save updated investment
      await this.investmentRepository.save(investment);

      // Send notification if approved or cancelled
      try {
        if (request.status === 'APPROVED') {
          await this.notificationService.sendInvestmentApprovalNotification(
            investment.getUserId().value,
            investment.getId().value,
            investment.getAmount().value
          );
        } else if (request.status === 'CANCELLED') {
          await this.notificationService.sendInvestmentCancellationNotification(
            investment.getUserId().value,
            investment.getId().value
          );
        }
      } catch (notificationError) {
        console.error('Failed to send notification:', notificationError);
        // Don't fail the status update if notification fails
      }

      // Create response
      const response = new UpdateInvestmentStatusResponse(
        investment.getId().value,
        investment.getStatus().value,
        investment.getApprovedAt()
      );

      return new Success(response);

    } catch (error) {
      console.error('Error in UpdateInvestmentStatusUseCase:', error);
      return new Failure(error as Error);
    }
  }
}