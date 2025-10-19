import { PrismaClient } from '@prisma/client';
import { ProjectRepository } from '../../domain/interfaces/repositories';
import { Project } from '../../domain/entities/Project';
import { ProjectId, ProjectStatus } from '../../domain/value-objects';
import { ProjectMapper } from '../mappers/ProjectMapper';

/**
 * PrismaProjectRepository
 * Implements ProjectRepository interface using Prisma ORM
 */
export class PrismaProjectRepository implements ProjectRepository {
  constructor(private readonly prisma: PrismaClient) {}

  /**
   * Find project by ID
   */
  async findById(id: ProjectId): Promise<Project | null> {
    try {
      const prismaProject = await this.prisma.project.findUnique({
        where: { id: id.value },
        include: {
          investments: true
        }
      });

      if (!prismaProject) {
        return null;
      }

      const validation = ProjectMapper.validatePrismaData(prismaProject);
      if (!validation.isValid) {
        console.warn('Invalid project data found:', validation.errors);
        return null;
      }

      return ProjectMapper.toDomain(prismaProject);
    } catch (error) {
      console.error('Error finding project by ID:', error);
      throw new Error(`Failed to find project by ID: ${id.value}`);
    }
  }

  /**
   * Find projects that can accept investments (Optimized)
   */
  async findAvailableProjects(): Promise<Project[]> {
    try {
      // Optimized query with funding progress calculation and investor count
      const prismaProjects = await this.prisma.$queryRaw<any[]>`
        SELECT p.*,
               CASE 
                 WHEN p.target_amount > 0 THEN (p.current_amount::float / p.target_amount::float * 100)
                 ELSE 0 
               END as funding_progress,
               COUNT(DISTINCT i.id) as investor_count,
               COUNT(DISTINCT CASE WHEN i.status IN ('APPROVED', 'ACTIVE', 'COMPLETED') THEN i.id END) as active_investors
        FROM projects p
        LEFT JOIN investments i ON p.id = i.project_id
        WHERE p.status = 'RECRUITING' 
          AND p.current_amount < p.target_amount
        GROUP BY p.id
        ORDER BY p.created_at DESC
      `;

      return ProjectMapper.toDomainList(prismaProjects.filter(project => {
        const validation = ProjectMapper.validatePrismaData(project);
        if (!validation.isValid) {
          console.warn('Invalid project data found:', validation.errors);
          return false;
        }
        return true;
      }));
    } catch (error) {
      console.error('Error finding available projects:', error);
      throw new Error('Failed to find available projects');
    }
  }

  /**
   * Find projects by status
   */
  async findByStatus(status: ProjectStatus): Promise<Project[]> {
    try {
      const prismaStatus = this.mapDomainStatusToPrisma(status);
      
      const prismaProjects = await this.prisma.project.findMany({
        where: { status: prismaStatus },
        include: {
          investments: true
        },
        orderBy: { createdAt: 'desc' }
      });

      return ProjectMapper.toDomainList(prismaProjects.filter(project => {
        const validation = ProjectMapper.validatePrismaData(project);
        if (!validation.isValid) {
          console.warn('Invalid project data found:', validation.errors);
          return false;
        }
        return true;
      }));
    } catch (error) {
      console.error('Error finding projects by status:', error);
      throw new Error(`Failed to find projects by status: ${status.value}`);
    }
  }

  /**
   * Find projects by location
   */
  async findByLocation(location: string): Promise<Project[]> {
    try {
      const prismaProjects = await this.prisma.project.findMany({
        where: { 
          location: {
            contains: location,
            mode: 'insensitive'
          }
        },
        include: {
          investments: true
        },
        orderBy: { createdAt: 'desc' }
      });

      return ProjectMapper.toDomainList(prismaProjects.filter(project => {
        const validation = ProjectMapper.validatePrismaData(project);
        if (!validation.isValid) {
          console.warn('Invalid project data found:', validation.errors);
          return false;
        }
        return true;
      }));
    } catch (error) {
      console.error('Error finding projects by location:', error);
      throw new Error(`Failed to find projects by location: ${location}`);
    }
  }

  /**
   * Find projects within capacity range
   */
  async findByCapacityRange(minCapacity: number, maxCapacity: number): Promise<Project[]> {
    try {
      const prismaProjects = await this.prisma.project.findMany({
        where: { 
          capacityKw: {
            gte: minCapacity.toString(),
            lte: maxCapacity.toString()
          }
        },
        include: {
          investments: true
        },
        orderBy: { capacityKw: 'desc' }
      });

      return ProjectMapper.toDomainList(prismaProjects.filter(project => {
        const validation = ProjectMapper.validatePrismaData(project);
        if (!validation.isValid) {
          console.warn('Invalid project data found:', validation.errors);
          return false;
        }
        return true;
      }));
    } catch (error) {
      console.error('Error finding projects by capacity range:', error);
      throw new Error(`Failed to find projects by capacity range: ${minCapacity} - ${maxCapacity}`);
    }
  }

  /**
   * Find active projects (operational or construction)
   */
  async findActiveProjects(): Promise<Project[]> {
    try {
      const prismaProjects = await this.prisma.project.findMany({
        where: { 
          status: { in: ['OPERATING', 'UNDER_CONSTRUCTION'] }
        },
        include: {
          investments: true
        },
        orderBy: { createdAt: 'desc' }
      });

      return ProjectMapper.toDomainList(prismaProjects.filter(project => {
        const validation = ProjectMapper.validatePrismaData(project);
        if (!validation.isValid) {
          console.warn('Invalid project data found:', validation.errors);
          return false;
        }
        return true;
      }));
    } catch (error) {
      console.error('Error finding active projects:', error);
      throw new Error('Failed to find active projects');
    }
  }

  /**
   * Find projects by funding progress range
   */
  async findByFundingProgressRange(minProgress: number, maxProgress: number): Promise<Project[]> {
    try {
      // Calculate funding progress in the database query
      const prismaProjects = await this.prisma.project.findMany({
        where: {
          AND: [
            {
              // currentAmount / targetAmount >= minProgress / 100
              currentAmount: {
                gte: this.prisma.project.fields.targetAmount
              }
            },
            {
              // currentAmount / targetAmount <= maxProgress / 100
              currentAmount: {
                lte: this.prisma.project.fields.targetAmount
              }
            }
          ]
        },
        include: {
          investments: true
        },
        orderBy: { createdAt: 'desc' }
      });

      // Filter by funding progress in application logic for more precise calculation
      const filteredProjects = prismaProjects.filter(project => {
        const validation = ProjectMapper.validatePrismaData(project);
        if (!validation.isValid) {
          console.warn('Invalid project data found:', validation.errors);
          return false;
        }

        const targetAmount = Number(project.targetAmount);
        const currentAmount = Number(project.currentAmount);
        
        if (targetAmount === 0) return false;
        
        const progress = (currentAmount / targetAmount) * 100;
        return progress >= minProgress && progress <= maxProgress;
      });

      return ProjectMapper.toDomainList(filteredProjects);
    } catch (error) {
      console.error('Error finding projects by funding progress range:', error);
      throw new Error(`Failed to find projects by funding progress range: ${minProgress}% - ${maxProgress}%`);
    }
  }

  /**
   * Save project entity
   */
  async save(project: Project): Promise<void> {
    try {
      const projectData = ProjectMapper.toPersistence(project);
      
      await this.prisma.project.upsert({
        where: { id: projectData.id },
        create: {
          ...projectData,
          createdAt: project.getCreatedAt()
        },
        update: ProjectMapper.toStatusUpdateData(project)
      });
    } catch (error) {
      console.error('Error saving project:', error);
      throw new Error(`Failed to save project: ${project.getId().value}`);
    }
  }

  /**
   * Delete project by ID
   */
  async delete(id: ProjectId): Promise<void> {
    try {
      await this.prisma.project.delete({
        where: { id: id.value }
      });
    } catch (error) {
      console.error('Error deleting project:', error);
      throw new Error(`Failed to delete project: ${id.value}`);
    }
  }

  /**
   * Update project status
   */
  async updateStatus(id: ProjectId, status: ProjectStatus): Promise<void> {
    try {
      await this.prisma.project.update({
        where: { id: id.value },
        data: { 
          status: this.mapDomainStatusToPrisma(status),
          updatedAt: new Date()
        }
      });
    } catch (error) {
      console.error('Error updating project status:', error);
      throw new Error(`Failed to update project status: ${id.value}`);
    }
  }

  /**
   * Update project investment amount
   */
  async updateInvestmentAmount(id: ProjectId, newCurrentAmount: number): Promise<void> {
    try {
      await this.prisma.project.update({
        where: { id: id.value },
        data: { 
          currentAmount: BigInt(newCurrentAmount),
          updatedAt: new Date()
        }
      });
    } catch (error) {
      console.error('Error updating project investment amount:', error);
      throw new Error(`Failed to update project investment amount: ${id.value}`);
    }
  }

  /**
   * Find projects with pagination
   */
  async findWithPagination(
    page: number, 
    limit: number, 
    filters?: {
      status?: string;
      location?: string;
      minCapacity?: number;
      maxCapacity?: number;
      searchTerm?: string;
    }
  ): Promise<{ projects: Project[]; total: number; page: number; limit: number }> {
    try {
      const skip = (page - 1) * limit;
      
      const where: any = {};
      
      if (filters?.status) {
        where.status = filters.status.toUpperCase();
      }
      
      if (filters?.location) {
        where.location = {
          contains: filters.location,
          mode: 'insensitive'
        };
      }
      
      if (filters?.minCapacity !== undefined || filters?.maxCapacity !== undefined) {
        where.capacityKw = {};
        if (filters.minCapacity !== undefined) {
          where.capacityKw.gte = filters.minCapacity.toString();
        }
        if (filters.maxCapacity !== undefined) {
          where.capacityKw.lte = filters.maxCapacity.toString();
        }
      }
      
      if (filters?.searchTerm) {
        where.OR = [
          { name: { contains: filters.searchTerm, mode: 'insensitive' } },
          { description: { contains: filters.searchTerm, mode: 'insensitive' } },
          { location: { contains: filters.searchTerm, mode: 'insensitive' } }
        ];
      }

      const [prismaProjects, total] = await Promise.all([
        this.prisma.project.findMany({
          where,
          include: {
            investments: true
          },
          skip,
          take: limit,
          orderBy: { createdAt: 'desc' }
        }),
        this.prisma.project.count({ where })
      ]);

      const projects = ProjectMapper.toDomainList(prismaProjects.filter(project => {
        const validation = ProjectMapper.validatePrismaData(project);
        if (!validation.isValid) {
          console.warn('Invalid project data found:', validation.errors);
          return false;
        }
        return true;
      }));

      return { projects, total, page, limit };
    } catch (error) {
      console.error('Error finding projects with pagination:', error);
      throw new Error('Failed to find projects with pagination');
    }
  }

  /**
   * Get project statistics
   */
  async getProjectStatistics(): Promise<{
    totalProjects: number;
    activeProjects: number;
    completedProjects: number;
    totalCapacity: number;
    totalInvestmentAmount: number;
  }> {
    try {
      const [
        totalProjects,
        activeProjects,
        completedProjects,
        capacitySum,
        investmentSum
      ] = await Promise.all([
        this.prisma.project.count(),
        this.prisma.project.count({
          where: { status: { in: ['OPERATING', 'UNDER_CONSTRUCTION'] } }
        }),
        this.prisma.project.count({
          where: { status: 'COMPLETED' }
        }),
        this.prisma.project.aggregate({
          _sum: { capacityKw: true }
        }),
        this.prisma.project.aggregate({
          _sum: { currentAmount: true }
        })
      ]);

      return {
        totalProjects,
        activeProjects,
        completedProjects,
        totalCapacity: Number(capacitySum._sum.capacityKw || 0),
        totalInvestmentAmount: Number(investmentSum._sum.currentAmount || 0)
      };
    } catch (error) {
      console.error('Error getting project statistics:', error);
      throw new Error('Failed to get project statistics');
    }
  }

  /**
   * Maps domain status to Prisma status
   */
  private mapDomainStatusToPrisma(domainStatus: ProjectStatus): string {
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
}