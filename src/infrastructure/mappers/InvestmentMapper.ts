import { Investment } from '../../domain/entities/Investment';
import { InvestmentId, UserId, ProjectId, Money, InvestmentType, InvestmentStatus } from '../../domain/value-objects';
import type { Investment as PrismaInvestment, Member as PrismaMember, Project as PrismaProject } from '@prisma/client';

/**
 * InvestmentMapper
 * Maps between Investment domain entity and Prisma Investment model
 */
export class InvestmentMapper {
  /**
   * Maps Prisma Investment model to Investment domain entity
   */
  public static toDomain(prismaInvestment: PrismaInvestment): Investment {
    return Investment.create({
      id: new InvestmentId(prismaInvestment.id),
      userId: new UserId(prismaInvestment.memberId), // Note: Using memberId as userId
      projectId: new ProjectId(prismaInvestment.projectId),
      amount: new Money(Number(prismaInvestment.totalAmount)),
      type: this.mapInvestmentType(prismaInvestment),
      status: InvestmentStatus.fromString(prismaInvestment.status),
      createdAt: prismaInvestment.createdAt,
      updatedAt: prismaInvestment.updatedAt,
      approvedAt: prismaInvestment.approvedAt || undefined,
      completedAt: undefined // Not directly available in Prisma model
    });
  }

  /**
   * Maps Investment domain entity to Prisma Investment model data
   */
  public static toPersistence(investment: Investment, memberId: string): {
    id: string;
    memberId: string;
    projectId: string;
    fixedContribution: bigint;
    memberLoan: bigint;
    totalAmount: bigint;
    expectedMonthlyReturn: bigint;
    investmentDate: Date;
    status: string;
    updatedAt: Date;
    approvedAt?: Date;
  } {
    const totalAmount = BigInt(investment.getAmount().value);
    
    // Determine fixed contribution and member loan based on investment type
    let fixedContribution: bigint;
    let memberLoan: bigint;
    
    if (investment.getType().isContribution()) {
      fixedContribution = totalAmount;
      memberLoan = BigInt(0);
    } else {
      fixedContribution = BigInt(100000); // Default fixed contribution
      memberLoan = totalAmount - fixedContribution;
    }

    // Calculate expected monthly return (simplified calculation)
    const expectedAnnualReturn = investment.getAmount().multiply(0.05); // 5% annual return
    const expectedMonthlyReturn = BigInt(Math.round(expectedAnnualReturn.value / 12));

    return {
      id: investment.getId().value,
      memberId,
      projectId: investment.getProjectId().value,
      fixedContribution,
      memberLoan,
      totalAmount,
      expectedMonthlyReturn,
      investmentDate: investment.getCreatedAt(),
      status: investment.getStatus().value.toUpperCase(),
      updatedAt: investment.getUpdatedAt(),
      approvedAt: investment.getApprovedAt()
    };
  }

  /**
   * Maps Investment domain entity for creation
   */
  public static toCreateData(investment: Investment, memberId: string): {
    id: string;
    memberId: string;
    projectId: string;
    fixedContribution: bigint;
    memberLoan: bigint;
    totalAmount: bigint;
    expectedMonthlyReturn: bigint;
    investmentDate: Date;
    status: string;
    createdAt: Date;
    updatedAt: Date;
  } {
    const persistenceData = this.toPersistence(investment, memberId);
    
    return {
      ...persistenceData,
      createdAt: investment.getCreatedAt()
    };
  }

  /**
   * Maps Investment domain entity for status update
   */
  public static toStatusUpdateData(investment: Investment): {
    status: string;
    updatedAt: Date;
    approvedAt?: Date;
  } {
    return {
      status: investment.getStatus().value.toUpperCase(),
      updatedAt: investment.getUpdatedAt(),
      approvedAt: investment.getApprovedAt()
    };
  }

  /**
   * Maps multiple Prisma Investments to domain entities
   */
  public static toDomainList(prismaInvestments: PrismaInvestment[]): Investment[] {
    return prismaInvestments.map(investment => this.toDomain(investment));
  }

  /**
   * Maps Prisma Investment with relations to domain entity
   */
  public static toDomainWithRelations(
    prismaInvestment: PrismaInvestment & {
      member?: PrismaMember;
      project?: PrismaProject;
    }
  ): Investment {
    return this.toDomain(prismaInvestment);
  }

  /**
   * Determines investment type from Prisma data
   */
  private static mapInvestmentType(prismaInvestment: PrismaInvestment): InvestmentType {
    // If member loan is greater than fixed contribution, it's primarily a loan
    if (prismaInvestment.memberLoan > prismaInvestment.fixedContribution) {
      return InvestmentType.loan();
    }
    
    // Otherwise, it's primarily a contribution
    return InvestmentType.contribution();
  }

  /**
   * Maps Prisma Investment status to domain status
   */
  private static mapPrismaStatusToDomain(prismaStatus: string): InvestmentStatus {
    const statusMap: Record<string, string> = {
      'PENDING': 'pending',
      'UNDER_REVIEW': 'pending',
      'APPROVED': 'approved',
      'REJECTED': 'rejected',
      'DEPOSIT_PENDING': 'approved',
      'DEPOSIT_COMPLETE': 'approved',
      'ACTIVE': 'approved',
      'COMPLETED': 'completed',
      'CANCELLED': 'cancelled'
    };

    const domainStatus = statusMap[prismaStatus] || 'pending';
    return InvestmentStatus.fromString(domainStatus);
  }

  /**
   * Maps domain status to Prisma status
   */
  private static mapDomainStatusToPrisma(domainStatus: InvestmentStatus): string {
    const statusMap: Record<string, string> = {
      'pending': 'PENDING',
      'approved': 'APPROVED',
      'rejected': 'REJECTED',
      'completed': 'COMPLETED',
      'cancelled': 'CANCELLED'
    };

    return statusMap[domainStatus.value] || 'PENDING';
  }

  /**
   * Validates that Prisma data can be mapped to domain entity
   */
  public static validatePrismaData(prismaInvestment: PrismaInvestment): {
    isValid: boolean;
    errors: string[];
  } {
    const errors: string[] = [];

    if (!prismaInvestment.id) {
      errors.push('Investment ID is required');
    }

    if (!prismaInvestment.memberId) {
      errors.push('Member ID is required');
    }

    if (!prismaInvestment.projectId) {
      errors.push('Project ID is required');
    }

    if (!prismaInvestment.totalAmount || prismaInvestment.totalAmount <= 0) {
      errors.push('Total amount must be greater than zero');
    }

    if (!prismaInvestment.status) {
      errors.push('Investment status is required');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  /**
   * Creates investment summary for reporting
   */
  public static toSummary(prismaInvestment: PrismaInvestment): {
    id: string;
    memberId: string;
    projectId: string;
    totalAmount: number;
    status: string;
    investmentDate: Date;
    type: string;
  } {
    return {
      id: prismaInvestment.id,
      memberId: prismaInvestment.memberId,
      projectId: prismaInvestment.projectId,
      totalAmount: Number(prismaInvestment.totalAmount),
      status: prismaInvestment.status,
      investmentDate: prismaInvestment.investmentDate,
      type: this.mapInvestmentType(prismaInvestment).value
    };
  }
}