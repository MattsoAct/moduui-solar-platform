import { Project } from '../../domain/entities/Project';
import { ProjectId, Money, ProjectStatus } from '../../domain/value-objects';
import type { Project as PrismaProject, Investment as PrismaInvestment } from '@prisma/client';

/**
 * ProjectMapper
 * Maps between Project domain entity and Prisma Project model
 */
export class ProjectMapper {
  /**
   * Maps Prisma Project model to Project domain entity
   */
  public static toDomain(prismaProject: PrismaProject): Project {
    return Project.create({
      id: new ProjectId(prismaProject.id),
      name: prismaProject.name,
      description: prismaProject.description || '',
      location: prismaProject.location,
      capacity: Number(prismaProject.capacityKw),
      targetAmount: new Money(Number(prismaProject.targetAmount)),
      currentAmount: new Money(Number(prismaProject.currentAmount)),
      status: this.mapPrismaStatusToDomain(prismaProject.status),
      expectedReturnRate: Number(prismaProject.expectedReturnRate) / 100, // Convert percentage to decimal
      startDate: prismaProject.startDate || prismaProject.createdAt,
      endDate: prismaProject.endDate || new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), // Default to 1 year from now
      createdAt: prismaProject.createdAt,
      updatedAt: prismaProject.updatedAt,
      completedAt: undefined // Not directly available in Prisma model
    });
  }

  /**
   * Maps Project domain entity to Prisma Project model data
   */
  public static toPersistence(project: Project): {
    id: string;
    name: string;
    description: string;
    location: string;
    capacityKw: string; // Decimal as string
    targetAmount: bigint;
    currentAmount: bigint;
    expectedReturnRate: string; // Decimal as string
    status: string;
    startDate: Date;
    endDate: Date;
    updatedAt: Date;
  } {
    return {
      id: project.getId().value,
      name: project.getName(),
      description: project.getDescription(),
      location: project.getLocation(),
      capacityKw: project.getCapacity().toString(),
      targetAmount: BigInt(project.getTargetAmount().value),
      currentAmount: BigInt(project.getCurrentAmount().value),
      expectedReturnRate: (project.getExpectedReturnRate() * 100).toFixed(2), // Convert to percentage
      status: this.mapDomainStatusToPrisma(project.getStatus()),
      startDate: project.getStartDate(),
      endDate: project.getEndDate(),
      updatedAt: project.getUpdatedAt()
    };
  }

  /**
   * Maps Project domain entity for creation
   */
  public static toCreateData(project: Project): {
    id: string;
    name: string;
    description: string;
    location: string;
    capacityKw: string;
    targetAmount: bigint;
    currentAmount: bigint;
    expectedReturnRate: string;
    status: string;
    startDate: Date;
    endDate: Date;
    createdAt: Date;
    updatedAt: Date;
  } {
    const persistenceData = this.toPersistence(project);
    
    return {
      ...persistenceData,
      createdAt: project.getCreatedAt()
    };
  }

  /**
   * Maps Project domain entity for status update
   */
  public static toStatusUpdateData(project: Project): {
    status: string;
    currentAmount: bigint;
    updatedAt: Date;
  } {
    return {
      status: this.mapDomainStatusToPrisma(project.getStatus()),
      currentAmount: BigInt(project.getCurrentAmount().value),
      updatedAt: project.getUpdatedAt()
    };
  }

  /**
   * Maps Project domain entity for investment amount update
   */
  public static toInvestmentUpdateData(project: Project): {
    currentAmount: bigint;
    updatedAt: Date;
  } {
    return {
      currentAmount: BigInt(project.getCurrentAmount().value),
      updatedAt: project.getUpdatedAt()
    };
  }

  /**
   * Maps multiple Prisma Projects to domain entities
   */
  public static toDomainList(prismaProjects: PrismaProject[]): Project[] {
    return prismaProjects.map(project => this.toDomain(project));
  }

  /**
   * Maps Prisma Project with investments to domain entity
   */
  public static toDomainWithInvestments(
    prismaProject: PrismaProject & {
      investments?: PrismaInvestment[];
    }
  ): Project {
    const project = this.toDomain(prismaProject);
    
    // If investments are included, we could update the current amount
    // based on the actual investments, but for now we trust the stored currentAmount
    
    return project;
  }

  /**
   * Maps Prisma Project status to domain status
   */
  private static mapPrismaStatusToDomain(prismaStatus: string): ProjectStatus {
    const statusMap: Record<string, string> = {
      'DRAFT': 'planning',
      'RECRUITING': 'fundraising',
      'FUNDING_COMPLETE': 'construction',
      'UNDER_CONSTRUCTION': 'construction',
      'OPERATING': 'operational',
      'COMPLETED': 'completed',
      'CANCELLED': 'cancelled'
    };

    const domainStatus = statusMap[prismaStatus] || 'planning';
    return ProjectStatus.fromString(domainStatus);
  }

  /**
   * Maps domain status to Prisma status
   */
  private static mapDomainStatusToPrisma(domainStatus: ProjectStatus): string {
    const statusMap: Record<string, string> = {
      'planning': 'DRAFT',
      'fundraising': 'RECRUITING',
      'construction': 'UNDER_CONSTRUCTION',
      'operational': 'OPERATING',
      'completed': 'COMPLETED',
      'cancelled': 'CANCELLED'
    };

    return statusMap[domainStatus.value] || 'DRAFT';
  }

  /**
   * Validates that Prisma data can be mapped to domain entity
   */
  public static validatePrismaData(prismaProject: PrismaProject): {
    isValid: boolean;
    errors: string[];
  } {
    const errors: string[] = [];

    if (!prismaProject.id) {
      errors.push('Project ID is required');
    }

    if (!prismaProject.name || prismaProject.name.trim().length < 3) {
      errors.push('Project name must be at least 3 characters long');
    }

    if (!prismaProject.location || prismaProject.location.trim().length < 3) {
      errors.push('Project location must be specified');
    }

    if (!prismaProject.capacityKw || Number(prismaProject.capacityKw) <= 0) {
      errors.push('Project capacity must be greater than zero');
    }

    if (!prismaProject.targetAmount || prismaProject.targetAmount <= 0) {
      errors.push('Target amount must be greater than zero');
    }

    if (!prismaProject.expectedReturnRate || Number(prismaProject.expectedReturnRate) <= 0) {
      errors.push('Expected return rate must be greater than zero');
    }

    if (!prismaProject.status) {
      errors.push('Project status is required');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  /**
   * Creates project summary for reporting
   */
  public static toSummary(prismaProject: PrismaProject): {
    id: string;
    name: string;
    location: string;
    capacity: number;
    targetAmount: number;
    currentAmount: number;
    fundingProgress: number;
    status: string;
    expectedReturnRate: number;
  } {
    const targetAmount = Number(prismaProject.targetAmount);
    const currentAmount = Number(prismaProject.currentAmount);
    const fundingProgress = targetAmount > 0 ? (currentAmount / targetAmount) * 100 : 0;

    return {
      id: prismaProject.id,
      name: prismaProject.name,
      location: prismaProject.location,
      capacity: Number(prismaProject.capacityKw),
      targetAmount,
      currentAmount,
      fundingProgress: Math.min(fundingProgress, 100),
      status: prismaProject.status,
      expectedReturnRate: Number(prismaProject.expectedReturnRate)
    };
  }

  /**
   * Maps project data for public display (without sensitive information)
   */
  public static toPublicData(prismaProject: PrismaProject): {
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
    images?: any;
  } {
    const summary = this.toSummary(prismaProject);
    
    return {
      ...summary,
      description: prismaProject.description || '',
      images: prismaProject.images
    };
  }

  /**
   * Maps project data for investment calculations
   */
  public static toInvestmentData(prismaProject: PrismaProject): {
    id: string;
    name: string;
    targetAmount: number;
    currentAmount: number;
    remainingAmount: number;
    expectedReturnRate: number;
    canAcceptInvestments: boolean;
  } {
    const targetAmount = Number(prismaProject.targetAmount);
    const currentAmount = Number(prismaProject.currentAmount);
    const remainingAmount = Math.max(0, targetAmount - currentAmount);
    const canAcceptInvestments = prismaProject.status === 'RECRUITING' && remainingAmount > 0;

    return {
      id: prismaProject.id,
      name: prismaProject.name,
      targetAmount,
      currentAmount,
      remainingAmount,
      expectedReturnRate: Number(prismaProject.expectedReturnRate),
      canAcceptInvestments
    };
  }
}