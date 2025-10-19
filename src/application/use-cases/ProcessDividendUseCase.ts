/**
 * Process Dividend Use Case
 * Handles the business logic for calculating and processing dividend payments
 */

import { UseCase, Result, Success, Failure } from '@/shared/types/common';
import { DomainError } from '@/shared/types/errors';
import { Investment } from '@/domain/entities/Investment';
import { Project } from '@/domain/entities/Project';
import { User } from '@/domain/entities/User';
import { Money } from '@/domain/value-objects';
import { UserRepository, ProjectRepository, InvestmentRepository } from '@/domain/interfaces/repositories';
import { PaymentGateway, NotificationService } from '@/application/interfaces/gateways';
import { ProcessDividendRequest, ProcessDividendResponse, DividendCalculationDto } from '@/application/dto';

export class ProcessDividendUseCase implements UseCase<ProcessDividendRequest, ProcessDividendResponse> {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly projectRepository: ProjectRepository,
    private readonly investmentRepository: InvestmentRepository,
    private readonly paymentGateway: PaymentGateway,
    private readonly notificationService: NotificationService
  ) {}

  public async execute(request: ProcessDividendRequest): Promise<Result<ProcessDividendResponse>> {
    try {
      // 1. Validate input
      const validationResult = this.validateRequest(request);
      if (!validationResult.isValid) {
        return new Failure(new DomainError('VALIDATION_ERROR', validationResult.errors.join(', ')));
      }

      // 2. Verify project exists and is eligible for dividends
      const project = await this.projectRepository.findById(request.projectId);
      if (!project) {
        return new Failure(new DomainError('PROJECT_NOT_FOUND', 'Project not found'));
      }

      if (!project.isActive()) {
        return new Failure(new DomainError('PROJECT_NOT_ACTIVE', 'Project must be active to process dividends'));
      }

      // 3. Verify processor authorization
      const processor = await this.userRepository.findById(request.processedBy);
      if (!processor) {
        return new Failure(new DomainError('PROCESSOR_NOT_FOUND', 'Dividend processor not found'));
      }

      // 4. Get all eligible investments for the project
      const projectInvestments = await this.investmentRepository.findByProjectId(request.projectId);
      const eligibleInvestments = projectInvestments.filter(investment => 
        investment.isEligibleForDividends() &&
        this.isInvestmentInPeriod(investment, request.dividendPeriod)
      );

      if (eligibleInvestments.length === 0) {
        return new Failure(new DomainError('NO_ELIGIBLE_INVESTMENTS', 'No eligible investments found for dividend processing'));
      }

      // 5. Calculate total eligible investment amount
      const totalEligibleAmount = eligibleInvestments.reduce(
        (sum, investment) => sum + investment.getAmount().value, 
        0
      );

      if (totalEligibleAmount === 0) {
        return new Failure(new DomainError('ZERO_ELIGIBLE_AMOUNT', 'Total eligible investment amount is zero'));
      }

      // 6. Calculate dividend for each investment
      const calculations: DividendCalculationDto[] = [];
      const userMap = new Map<string, User>();

      for (const investment of eligibleInvestments) {
        // Get user information (cache to avoid repeated queries)
        let user = userMap.get(investment.getUserId().value);
        if (!user) {
          user = await this.userRepository.findById(investment.getUserId());
          if (user) {
            userMap.set(investment.getUserId().value, user);
          }
        }

        if (!user) {
          console.warn(`User not found for investment ${investment.getId().value}`);
          continue;
        }

        // Calculate dividend amount proportionally
        const investmentRatio = investment.getAmount().value / totalEligibleAmount;
        const dividendAmount = Math.round(request.totalDividendAmount.value * investmentRatio);
        
        // Calculate dividend rate
        const dividendRate = dividendAmount / investment.getAmount().value;

        // Calculate tax (assuming 15.4% tax rate for dividend income)
        const taxRate = 0.154;
        const taxAmount = Math.round(dividendAmount * taxRate);
        const netDividendAmount = dividendAmount - taxAmount;

        const calculation: DividendCalculationDto = {
          investmentId: investment.getId().value,
          userId: investment.getUserId().value,
          investmentAmount: investment.getAmount().value,
          dividendAmount: dividendAmount,
          dividendRate: dividendRate,
          taxAmount: taxAmount,
          netDividendAmount: netDividendAmount
        };

        calculations.push(calculation);
      }

      // 7. Validate total calculations
      const totalCalculatedDividend = calculations.reduce((sum, calc) => sum + calc.dividendAmount, 0);
      const dividendDifference = Math.abs(totalCalculatedDividend - request.totalDividendAmount.value);
      
      // Allow small rounding differences (up to 1 KRW per investment)
      if (dividendDifference > calculations.length) {
        return new Failure(new DomainError('CALCULATION_ERROR', 
          `Dividend calculation mismatch. Expected: ${request.totalDividendAmount.value}, Calculated: ${totalCalculatedDividend}`));
      }

      // 8. Process payments (in a real system, this would be done asynchronously)
      const paymentResults = await this.processPayments(calculations);
      const successfulPayments = paymentResults.filter(result => result.success).length;
      const failedPayments = paymentResults.length - successfulPayments;

      // 9. Send notifications to investors
      await this.sendDividendNotifications(calculations, userMap, project, request);

      // 10. Generate dividend ID and prepare response
      const dividendId = `div_${Date.now()}_${request.projectId.value}`;
      const uniqueInvestors = new Set(calculations.map(calc => calc.userId)).size;

      const response: ProcessDividendResponse = {
        dividendId: dividendId,
        projectId: request.projectId.value,
        totalDividendAmount: request.totalDividendAmount.value,
        totalInvestments: calculations.length,
        totalInvestors: uniqueInvestors,
        calculations: calculations,
        processedAt: new Date(),
        paymentDate: request.paymentDate,
        status: failedPayments === 0 ? 'COMPLETED' : 'PARTIALLY_COMPLETED'
      };

      return new Success(response);

    } catch (error) {
      console.error('ProcessDividendUseCase error:', error);
      return new Failure(new DomainError('INTERNAL_ERROR', 'An unexpected error occurred while processing dividends'));
    }
  }

  private validateRequest(request: ProcessDividendRequest): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];

    // Validate required fields
    if (!request.projectId) {
      errors.push('Project ID is required');
    }

    if (!request.totalDividendAmount || request.totalDividendAmount.isZero()) {
      errors.push('Total dividend amount must be greater than zero');
    }

    if (!request.dividendPeriod) {
      errors.push('Dividend period is required');
    }

    if (!request.paymentDate) {
      errors.push('Payment date is required');
    }

    if (!request.processedBy) {
      errors.push('Processor ID is required');
    }

    // Validate dividend period
    if (request.dividendPeriod) {
      if (!request.dividendPeriod.startDate || !request.dividendPeriod.endDate) {
        errors.push('Dividend period must have both start and end dates');
      }

      if (request.dividendPeriod.startDate && request.dividendPeriod.endDate && 
          request.dividendPeriod.startDate >= request.dividendPeriod.endDate) {
        errors.push('Dividend period start date must be before end date');
      }
    }

    // Validate payment date
    if (request.paymentDate && request.paymentDate < new Date()) {
      errors.push('Payment date cannot be in the past');
    }

    // Validate dividend amount
    if (request.totalDividendAmount && request.totalDividendAmount.value > 1000000000) {
      errors.push('Total dividend amount cannot exceed 1,000,000,000 KRW');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  private isInvestmentInPeriod(investment: Investment, period: { startDate: Date; endDate: Date }): boolean {
    const investmentDate = investment.getApprovedAt() || investment.getCreatedAt();
    return investmentDate >= period.startDate && investmentDate <= period.endDate;
  }

  private async processPayments(calculations: DividendCalculationDto[]): Promise<Array<{ success: boolean; error?: string }>> {
    const results: Array<{ success: boolean; error?: string }> = [];

    for (const calculation of calculations) {
      try {
        // In a real implementation, this would integrate with actual payment systems
        // For now, we'll simulate payment processing
        const paymentResult = await this.simulatePayment(calculation);
        results.push(paymentResult);
      } catch (error) {
        results.push({ 
          success: false, 
          error: error instanceof Error ? error.message : 'Unknown payment error' 
        });
      }
    }

    return results;
  }

  private async simulatePayment(calculation: DividendCalculationDto): Promise<{ success: boolean; error?: string }> {
    // Simulate payment processing delay
    await new Promise(resolve => setTimeout(resolve, 100));

    // Simulate 95% success rate
    const success = Math.random() > 0.05;
    
    if (success) {
      return { success: true };
    } else {
      return { 
        success: false, 
        error: 'Payment gateway temporarily unavailable' 
      };
    }
  }

  private async sendDividendNotifications(
    calculations: DividendCalculationDto[],
    userMap: Map<string, User>,
    project: Project,
    request: ProcessDividendRequest
  ): Promise<void> {
    const notificationPromises = calculations.map(async (calculation) => {
      const user = userMap.get(calculation.userId);
      if (!user) return;

      try {
        await this.notificationService.sendNotification({
          type: 'EMAIL',
          recipient: user.getEmail(),
          subject: '배당금 지급 안내',
          message: `${project.getName()} 프로젝트의 배당금 ${calculation.netDividendAmount.toLocaleString()}원이 지급되었습니다.`,
          templateId: 'dividend_payment',
          templateData: {
            userName: user.getName(),
            projectName: project.getName(),
            investmentAmount: calculation.investmentAmount,
            dividendAmount: calculation.dividendAmount,
            taxAmount: calculation.taxAmount,
            netDividendAmount: calculation.netDividendAmount,
            dividendRate: (calculation.dividendRate * 100).toFixed(2),
            paymentDate: request.paymentDate,
            dividendPeriod: request.dividendPeriod
          }
        });
      } catch (error) {
        console.error(`Failed to send dividend notification to user ${calculation.userId}:`, error);
      }
    });

    // Send all notifications concurrently
    await Promise.allSettled(notificationPromises);
  }
}