/**
 * Create Investment Use Case
 * Handles the business logic for creating new investments
 */

import { UseCase, Result, Success, Failure } from '@/shared/types/common';
import { DomainError } from '@/shared/types/errors';
import { User } from '@/domain/entities/User';
import { Project } from '@/domain/entities/Project';
import { Investment } from '@/domain/entities/Investment';
import { InvestmentId, InvestmentStatus } from '@/domain/value-objects';
import { UserRepository, ProjectRepository, InvestmentRepository } from '@/domain/interfaces/repositories';
import { PaymentGateway, NotificationService } from '@/application/interfaces/gateways';
import { CreateInvestmentRequest, CreateInvestmentResponse } from '@/application/dto';

export class CreateInvestmentUseCase implements UseCase<CreateInvestmentRequest, CreateInvestmentResponse> {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly projectRepository: ProjectRepository,
    private readonly investmentRepository: InvestmentRepository,
    private readonly paymentGateway: PaymentGateway,
    private readonly notificationService: NotificationService
  ) {}

  public async execute(request: CreateInvestmentRequest): Promise<Result<CreateInvestmentResponse>> {
    try {
      // 1. Validate input
      const validationResult = this.validateRequest(request);
      if (!validationResult.isValid) {
        return new Failure(new DomainError('VALIDATION_ERROR', validationResult.errors.join(', ')));
      }

      // 2. Get user and validate eligibility
      const user = await this.userRepository.findById(request.userId);
      if (!user) {
        return new Failure(new DomainError('USER_NOT_FOUND', 'User not found'));
      }

      const userEligibility = user.getInvestmentEligibility();
      if (!userEligibility.eligible) {
        return new Failure(new DomainError('USER_NOT_ELIGIBLE', userEligibility.reasons.join(', ')));
      }

      // 3. Get project and validate availability
      const project = await this.projectRepository.findById(request.projectId);
      if (!project) {
        return new Failure(new DomainError('PROJECT_NOT_FOUND', 'Project not found'));
      }

      if (!project.canAcceptInvestments()) {
        return new Failure(new DomainError('PROJECT_NOT_ACCEPTING_INVESTMENTS', 'Project is not accepting investments'));
      }

      if (!project.canAcceptInvestment(request.amount)) {
        const remainingAmount = project.getRemainingAmount();
        return new Failure(new DomainError('INVESTMENT_AMOUNT_EXCEEDS_REMAINING', 
          `Investment amount exceeds remaining target. Remaining: ${remainingAmount.value}`));
      }

      // 4. Validate business rules
      if (!user.canInvest(request.amount)) {
        return new Failure(new DomainError('INVESTMENT_NOT_ALLOWED', 'User cannot invest this amount'));
      }

      // 5. Check for duplicate investments (business rule: prevent duplicate pending investments)
      const existingInvestments = await this.investmentRepository.findByUserAndProject(
        request.userId, 
        request.projectId
      );
      const hasPendingInvestment = existingInvestments.some(inv => inv.getStatus().isPending());
      if (hasPendingInvestment) {
        return new Failure(new DomainError('DUPLICATE_INVESTMENT', 'User already has a pending investment for this project'));
      }

      // 6. Create investment entity
      const investmentId = InvestmentId.generate();
      const investment = Investment.create({
        id: investmentId,
        userId: request.userId,
        projectId: request.projectId,
        amount: request.amount,
        type: request.type,
        status: InvestmentStatus.pending()
      });

      // 7. Validate investment entity
      const investmentValidation = investment.validate();
      if (!investmentValidation.isValid) {
        return new Failure(new DomainError('INVESTMENT_VALIDATION_ERROR', investmentValidation.errors.join(', ')));
      }

      // 8. Save investment
      await this.investmentRepository.save(investment);

      // 9. Create payment (virtual account or direct payment)
      let paymentInfo;
      try {
        const paymentResult = await this.paymentGateway.createVirtualAccount(
          request.userId,
          request.amount,
          24 // 24 hours expiry
        );

        if (paymentResult.isFailure()) {
          // Rollback: Delete the investment if payment creation fails
          await this.investmentRepository.delete(investmentId);
          return new Failure(new DomainError('PAYMENT_CREATION_FAILED', paymentResult.error.message));
        }

        const virtualAccount = paymentResult.value;
        paymentInfo = {
          paymentId: `va_${investmentId.value}`,
          virtualAccountNumber: virtualAccount.accountNumber,
          bankCode: virtualAccount.bankCode,
          bankName: virtualAccount.bankName,
          expiryDate: virtualAccount.expiryDate
        };
      } catch (error) {
        // Rollback: Delete the investment if payment creation fails
        await this.investmentRepository.delete(investmentId);
        return new Failure(new DomainError('PAYMENT_GATEWAY_ERROR', 'Failed to create payment method'));
      }

      // 10. Send notification to user
      try {
        await this.notificationService.sendNotification({
          type: 'EMAIL',
          recipient: user.getEmail(),
          subject: '투자 신청이 접수되었습니다',
          message: `${project.getName()} 프로젝트에 대한 ${request.amount.value.toLocaleString()}원 투자 신청이 접수되었습니다.`,
          templateId: 'investment_created',
          templateData: {
            userName: user.getName(),
            projectName: project.getName(),
            investmentAmount: request.amount.value,
            investmentType: request.type.value,
            paymentInfo: paymentInfo
          }
        });
      } catch (error) {
        // Don't fail the entire operation if notification fails
        console.error('Failed to send investment notification:', error);
      }

      // 11. Return success response
      const response: CreateInvestmentResponse = {
        investmentId: investmentId,
        status: investment.getStatus().value,
        paymentInfo: paymentInfo,
        createdAt: investment.getCreatedAt()
      };

      return new Success(response);

    } catch (error) {
      console.error('CreateInvestmentUseCase error:', error);
      return new Failure(new DomainError('INTERNAL_ERROR', 'An unexpected error occurred'));
    }
  }

  private validateRequest(request: CreateInvestmentRequest): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];

    // Validate required fields
    if (!request.userId) {
      errors.push('User ID is required');
    }

    if (!request.projectId) {
      errors.push('Project ID is required');
    }

    if (!request.amount) {
      errors.push('Investment amount is required');
    }

    if (!request.type) {
      errors.push('Investment type is required');
    }

    // Validate amount
    if (request.amount && request.amount.isZero()) {
      errors.push('Investment amount must be greater than zero');
    }

    if (request.amount && request.amount.value < 100000) {
      errors.push('Minimum investment amount is 100,000 KRW');
    }

    if (request.amount && request.amount.value > 100000000) {
      errors.push('Maximum investment amount is 100,000,000 KRW');
    }

    // Validate investment type
    if (request.type && !['CONTRIBUTION', 'LOAN'].includes(request.type.value)) {
      errors.push('Investment type must be either CONTRIBUTION or LOAN');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }
}