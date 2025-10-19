import { PrismaClient } from '@prisma/client';
import { InvestmentRepository } from '../../domain/interfaces/repositories';
import { Investment } from '../../domain/entities/Investment';
import { InvestmentId, UserId, ProjectId, InvestmentStatus, InvestmentType } from '../../domain/value-objects';
import { InvestmentMapper } from '../mappers/InvestmentMapper';

/**
 * PrismaInvestmentRepository
 * Implements InvestmentRepository interface using Prisma ORM
 */
export class PrismaInvestmentRepository implements InvestmentRepository {
  constructor(private readonly prisma: PrismaClient) {}

  /**
   * Find investment by ID
   */
  async findById(id: InvestmentId): Promise<Investment | null> {
    try {
      const prismaInvestment = await this.prisma.investment.findUnique({
        where: { id: id.value },
        include: {
          member: true,
          project: true
        }
      });

      if (!prismaInvestment) {
        return null;
      }

      const validation = InvestmentMapper.validatePrismaData(prismaInvestment);
      if (!validation.isValid) {
        console.warn('Invalid investment data found:', validation.errors);
        return null;
      }

      return InvestmentMapper.toDomain(prismaInvestment);
    } catch (error) {
      console.error('Error finding investment by ID:', error);
      throw new Error(`Failed to find investment by ID: ${id.value}`);
    }
  }

  /**
   * Find investments by user ID (Optimized)
   */
  async findByUserId(userId: UserId): Promise<Investment[]> {
    try {
      // Optimized query with specific field selection and better join
      const prismaInvestments = await this.prisma.investment.findMany({
        where: { 
          member: {
            userId: userId.value
          }
        },
        select: {
          id: true,
          memberId: true,
          projectId: true,
          fixedContribution: true,
          memberLoan: true,
          totalAmount: true,
          expectedMonthlyReturn: true,
          investmentDate: true,
          status: true,
          createdAt: true,
          updatedAt: true,
          member: {
            select: {
              id: true,
              userId: true,
              memberNumber: true,
              name: true,
              status: true
            }
          },
          project: {
            select: {
              id: true,
              name: true,
              status: true,
              expectedReturnRate: true,
              location: true
            }
          }
        },
        orderBy: { createdAt: 'desc' }
      });

      return InvestmentMapper.toDomainList(prismaInvestments.filter(investment => {
        const validation = InvestmentMapper.validatePrismaData(investment);
        if (!validation.isValid) {
          console.warn('Invalid investment data found:', validation.errors);
          return false;
        }
        return true;
      }));
    } catch (error) {
      console.error('Error finding investments by user ID:', error);
      throw new Error(`Failed to find investments by user ID: ${userId.value}`);
    }
  }

  /**
   * Find investments by project ID
   */
  async findByProjectId(projectId: ProjectId): Promise<Investment[]> {
    try {
      const prismaInvestments = await this.prisma.investment.findMany({
        where: { projectId: projectId.value },
        include: {
          member: true,
          project: true
        },
        orderBy: { createdAt: 'desc' }
      });

      return InvestmentMapper.toDomainList(prismaInvestments.filter(investment => {
        const validation = InvestmentMapper.validatePrismaData(investment);
        if (!validation.isValid) {
          console.warn('Invalid investment data found:', validation.errors);
          return false;
        }
        return true;
      }));
    } catch (error) {
      console.error('Error finding investments by project ID:', error);
      throw new Error(`Failed to find investments by project ID: ${projectId.value}`);
    }
  }

  /**
   * Find investments by status
   */
  async findByStatus(status: InvestmentStatus): Promise<Investment[]> {
    try {
      const prismaStatus = status.value.toUpperCase();
      
      const prismaInvestments = await this.prisma.investment.findMany({
        where: { status: prismaStatus },
        include: {
          member: true,
          project: true
        },
        orderBy: { createdAt: 'desc' }
      });

      return InvestmentMapper.toDomainList(prismaInvestments.filter(investment => {
        const validation = InvestmentMapper.validatePrismaData(investment);
        if (!validation.isValid) {
          console.warn('Invalid investment data found:', validation.errors);
          return false;
        }
        return true;
      }));
    } catch (error) {
      console.error('Error finding investments by status:', error);
      throw new Error(`Failed to find investments by status: ${status.value}`);
    }
  }

  /**
   * Find investments by type
   */
  async findByType(type: InvestmentType): Promise<Investment[]> {
    try {
      // Filter by investment type logic based on contribution vs loan amounts
      const prismaInvestments = await this.prisma.investment.findMany({
        include: {
          member: true,
          project: true
        },
        orderBy: { createdAt: 'desc' }
      });

      // Filter investments based on type
      const filteredInvestments = prismaInvestments.filter(investment => {
        const validation = InvestmentMapper.validatePrismaData(investment);
        if (!validation.isValid) {
          console.warn('Invalid investment data found:', validation.errors);
          return false;
        }

        // Determine type based on contribution vs loan amounts
        const isLoanType = investment.memberLoan > investment.fixedContribution;
        
        if (type.isLoan() && isLoanType) return true;
        if (type.isContribution() && !isLoanType) return true;
        
        return false;
      });

      return InvestmentMapper.toDomainList(filteredInvestments);
    } catch (error) {
      console.error('Error finding investments by type:', error);
      throw new Error(`Failed to find investments by type: ${type.value}`);
    }
  }

  /**
   * Find pending investments that need processing
   */
  async findPendingInvestments(): Promise<Investment[]> {
    try {
      const prismaInvestments = await this.prisma.investment.findMany({
        where: { 
          status: { in: ['PENDING', 'UNDER_REVIEW'] }
        },
        include: {
          member: true,
          project: true
        },
        orderBy: { createdAt: 'asc' } // Oldest first for processing
      });

      return InvestmentMapper.toDomainList(prismaInvestments.filter(investment => {
        const validation = InvestmentMapper.validatePrismaData(investment);
        if (!validation.isValid) {
          console.warn('Invalid investment data found:', validation.errors);
          return false;
        }
        return true;
      }));
    } catch (error) {
      console.error('Error finding pending investments:', error);
      throw new Error('Failed to find pending investments');
    }
  }

  /**
   * Find active investments eligible for dividends
   */
  async findActiveInvestments(): Promise<Investment[]> {
    try {
      const prismaInvestments = await this.prisma.investment.findMany({
        where: { 
          status: { in: ['APPROVED', 'ACTIVE', 'DEPOSIT_COMPLETE'] }
        },
        include: {
          member: true,
          project: true
        },
        orderBy: { createdAt: 'desc' }
      });

      return InvestmentMapper.toDomainList(prismaInvestments.filter(investment => {
        const validation = InvestmentMapper.validatePrismaData(investment);
        if (!validation.isValid) {
          console.warn('Invalid investment data found:', validation.errors);
          return false;
        }
        return true;
      }));
    } catch (error) {
      console.error('Error finding active investments:', error);
      throw new Error('Failed to find active investments');
    }
  }

  /**
   * Find investments by user and project
   */
  async findByUserAndProject(userId: UserId, projectId: ProjectId): Promise<Investment[]> {
    try {
      const prismaInvestments = await this.prisma.investment.findMany({
        where: { 
          projectId: projectId.value,
          member: {
            userId: userId.value
          }
        },
        include: {
          member: true,
          project: true
        },
        orderBy: { createdAt: 'desc' }
      });

      return InvestmentMapper.toDomainList(prismaInvestments.filter(investment => {
        const validation = InvestmentMapper.validatePrismaData(investment);
        if (!validation.isValid) {
          console.warn('Invalid investment data found:', validation.errors);
          return false;
        }
        return true;
      }));
    } catch (error) {
      console.error('Error finding investments by user and project:', error);
      throw new Error(`Failed to find investments by user ${userId.value} and project ${projectId.value}`);
    }
  }

  /**
   * Find investments within date range
   */
  async findByDateRange(startDate: Date, endDate: Date): Promise<Investment[]> {
    try {
      const prismaInvestments = await this.prisma.investment.findMany({
        where: { 
          createdAt: {
            gte: startDate,
            lte: endDate
          }
        },
        include: {
          member: true,
          project: true
        },
        orderBy: { createdAt: 'desc' }
      });

      return InvestmentMapper.toDomainList(prismaInvestments.filter(investment => {
        const validation = InvestmentMapper.validatePrismaData(investment);
        if (!validation.isValid) {
          console.warn('Invalid investment data found:', validation.errors);
          return false;
        }
        return true;
      }));
    } catch (error) {
      console.error('Error finding investments by date range:', error);
      throw new Error(`Failed to find investments by date range: ${startDate} - ${endDate}`);
    }
  }

  /**
   * Find investments by amount range
   */
  async findByAmountRange(minAmount: number, maxAmount: number): Promise<Investment[]> {
    try {
      const prismaInvestments = await this.prisma.investment.findMany({
        where: { 
          totalAmount: {
            gte: BigInt(minAmount),
            lte: BigInt(maxAmount)
          }
        },
        include: {
          member: true,
          project: true
        },
        orderBy: { totalAmount: 'desc' }
      });

      return InvestmentMapper.toDomainList(prismaInvestments.filter(investment => {
        const validation = InvestmentMapper.validatePrismaData(investment);
        if (!validation.isValid) {
          console.warn('Invalid investment data found:', validation.errors);
          return false;
        }
        return true;
      }));
    } catch (error) {
      console.error('Error finding investments by amount range:', error);
      throw new Error(`Failed to find investments by amount range: ${minAmount} - ${maxAmount}`);
    }
  }

  /**
   * Get total investment amount by user (Optimized)
   */
  async getTotalInvestmentByUser(userId: UserId): Promise<number> {
    try {
      // Use raw query for better performance with proper index usage
      const result = await this.prisma.$queryRaw<[{ total: bigint | null }]>`
        SELECT COALESCE(SUM(i.total_amount), 0) as total
        FROM investments i
        JOIN members m ON i.member_id = m.id
        WHERE m.user_id = ${userId.value}
          AND i.status IN ('APPROVED', 'ACTIVE', 'DEPOSIT_COMPLETE', 'COMPLETED')
      `;

      return Number(result[0].total || 0);
    } catch (error) {
      console.error('Error getting total investment by user:', error);
      throw new Error(`Failed to get total investment by user: ${userId.value}`);
    }
  }

  /**
   * Get total investment amount by project
   */
  async getTotalInvestmentByProject(projectId: ProjectId): Promise<number> {
    try {
      const result = await this.prisma.investment.aggregate({
        where: { 
          projectId: projectId.value,
          status: { in: ['APPROVED', 'ACTIVE', 'DEPOSIT_COMPLETE', 'COMPLETED'] }
        },
        _sum: {
          totalAmount: true
        }
      });

      return Number(result._sum.totalAmount || 0);
    } catch (error) {
      console.error('Error getting total investment by project:', error);
      throw new Error(`Failed to get total investment by project: ${projectId.value}`);
    }
  }

  /**
   * Save investment entity
   */
  async save(investment: Investment): Promise<void> {
    try {
      // First, find the member ID for this user
      const member = await this.prisma.member.findFirst({
        where: { userId: investment.getUserId().value }
      });

      if (!member) {
        throw new Error(`Member not found for user: ${investment.getUserId().value}`);
      }

      const investmentData = InvestmentMapper.toPersistence(investment, member.id);
      
      await this.prisma.investment.upsert({
        where: { id: investmentData.id },
        create: {
          ...investmentData,
          createdAt: investment.getCreatedAt()
        },
        update: InvestmentMapper.toStatusUpdateData(investment)
      });
    } catch (error) {
      console.error('Error saving investment:', error);
      throw new Error(`Failed to save investment: ${investment.getId().value}`);
    }
  }

  /**
   * Delete investment by ID
   */
  async delete(id: InvestmentId): Promise<void> {
    try {
      await this.prisma.investment.delete({
        where: { id: id.value }
      });
    } catch (error) {
      console.error('Error deleting investment:', error);
      throw new Error(`Failed to delete investment: ${id.value}`);
    }
  }

  /**
   * Update investment status
   */
  async updateStatus(id: InvestmentId, status: InvestmentStatus): Promise<void> {
    try {
      await this.prisma.investment.update({
        where: { id: id.value },
        data: { 
          status: status.value.toUpperCase(),
          updatedAt: new Date(),
          ...(status.isApproved() && { approvedAt: new Date() })
        }
      });
    } catch (error) {
      console.error('Error updating investment status:', error);
      throw new Error(`Failed to update investment status: ${id.value}`);
    }
  }

  /**
   * Find investments with pagination
   */
  async findWithPagination(
    page: number, 
    limit: number, 
    filters?: {
      status?: string;
      projectId?: string;
      userId?: string;
      minAmount?: number;
      maxAmount?: number;
    }
  ): Promise<{ investments: Investment[]; total: number; page: number; limit: number }> {
    try {
      const skip = (page - 1) * limit;
      
      const where: any = {};
      
      if (filters?.status) {
        where.status = filters.status.toUpperCase();
      }
      
      if (filters?.projectId) {
        where.projectId = filters.projectId;
      }
      
      if (filters?.userId) {
        where.member = { userId: filters.userId };
      }
      
      if (filters?.minAmount !== undefined || filters?.maxAmount !== undefined) {
        where.totalAmount = {};
        if (filters.minAmount !== undefined) {
          where.totalAmount.gte = BigInt(filters.minAmount);
        }
        if (filters.maxAmount !== undefined) {
          where.totalAmount.lte = BigInt(filters.maxAmount);
        }
      }

      const [prismaInvestments, total] = await Promise.all([
        this.prisma.investment.findMany({
          where,
          include: {
            member: true,
            project: true
          },
          skip,
          take: limit,
          orderBy: { createdAt: 'desc' }
        }),
        this.prisma.investment.count({ where })
      ]);

      const investments = InvestmentMapper.toDomainList(prismaInvestments.filter(investment => {
        const validation = InvestmentMapper.validatePrismaData(investment);
        if (!validation.isValid) {
          console.warn('Invalid investment data found:', validation.errors);
          return false;
        }
        return true;
      }));

      return { investments, total, page, limit };
    } catch (error) {
      console.error('Error finding investments with pagination:', error);
      throw new Error('Failed to find investments with pagination');
    }
  }
}