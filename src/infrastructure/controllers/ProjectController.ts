import { NextRequest, NextResponse } from 'next/server';
import { ProjectId, ProjectStatus, Money } from '../../domain/value-objects';

/**
 * ProjectController
 * Handles HTTP requests for project operations
 */
export class ProjectController {
  constructor() {
    // In a full implementation, inject use cases here
    // private readonly getProjectsUseCase: GetProjectsUseCase,
    // private readonly getProjectByIdUseCase: GetProjectByIdUseCase,
    // private readonly createProjectUseCase: CreateProjectUseCase,
    // etc.
  }

  /**
   * Get all projects with filtering and pagination
   * GET /api/projects
   */
  async getProjects(request: NextRequest): Promise<NextResponse> {
    try {
      const { searchParams } = new URL(request.url);
      const page = parseInt(searchParams.get('page') || '1');
      const limit = parseInt(searchParams.get('limit') || '10');
      const status = searchParams.get('status');
      const search = searchParams.get('search') || '';
      const location = searchParams.get('location');
      const minCapacity = searchParams.get('minCapacity');
      const maxCapacity = searchParams.get('maxCapacity');

      // Validate pagination parameters
      if (page < 1 || limit < 1 || limit > 100) {
        return this.createErrorResponse(
          'VALIDATION_ERROR',
          'Invalid pagination parameters',
          400
        );
      }

      // Validate status if provided
      if (status) {
        try {
          ProjectStatus.fromString(status);
        } catch (error) {
          return this.createErrorResponse(
            'VALIDATION_ERROR',
            'Invalid project status',
            400
          );
        }
      }

      // For now, return mock data
      // In a full implementation, you would use a GetProjectsUseCase
      const mockProjects = [
        {
          id: 'project-1',
          name: '서울 태양광 발전소 1호',
          description: '서울시 강남구에 위치한 태양광 발전소',
          location: '서울시 강남구',
          capacity: 100.5,
          targetAmount: 1000000000,
          currentAmount: 750000000,
          fundingProgress: 75,
          status: 'RECRUITING',
          expectedReturnRate: 5.2,
          investorCount: 15,
          startDate: new Date('2024-01-01'),
          endDate: new Date('2024-12-31'),
          createdAt: new Date('2023-12-01'),
          updatedAt: new Date()
        },
        {
          id: 'project-2',
          name: '부산 태양광 발전소 2호',
          description: '부산시 해운대구에 위치한 태양광 발전소',
          location: '부산시 해운대구',
          capacity: 150.0,
          targetAmount: 1500000000,
          currentAmount: 1500000000,
          fundingProgress: 100,
          status: 'OPERATING',
          expectedReturnRate: 4.8,
          investorCount: 25,
          startDate: new Date('2023-06-01'),
          endDate: new Date('2024-05-31'),
          createdAt: new Date('2023-05-01'),
          updatedAt: new Date()
        }
      ];

      // Apply filters
      let filteredProjects = mockProjects;

      if (status) {
        filteredProjects = filteredProjects.filter(p => p.status === status.toUpperCase());
      }

      if (search) {
        filteredProjects = filteredProjects.filter(p => 
          p.name.toLowerCase().includes(search.toLowerCase()) ||
          p.location.toLowerCase().includes(search.toLowerCase()) ||
          p.description.toLowerCase().includes(search.toLowerCase())
        );
      }

      if (location) {
        filteredProjects = filteredProjects.filter(p => 
          p.location.toLowerCase().includes(location.toLowerCase())
        );
      }

      if (minCapacity) {
        filteredProjects = filteredProjects.filter(p => p.capacity >= parseFloat(minCapacity));
      }

      if (maxCapacity) {
        filteredProjects = filteredProjects.filter(p => p.capacity <= parseFloat(maxCapacity));
      }

      // Apply pagination
      const total = filteredProjects.length;
      const startIndex = (page - 1) * limit;
      const endIndex = startIndex + limit;
      const paginatedProjects = filteredProjects.slice(startIndex, endIndex);

      return NextResponse.json({
        success: true,
        data: paginatedProjects,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit)
        },
        timestamp: new Date()
      });

    } catch (error) {
      console.error('Error getting projects:', error);
      return this.createErrorResponse(
        'SYSTEM_ERROR',
        'Failed to get projects',
        500,
        error
      );
    }
  }

  /**
   * Get project by ID
   * GET /api/projects/[id]
   */
  async getProjectById(request: NextRequest, params: { id: string }): Promise<NextResponse> {
    try {
      const { id } = params;

      if (!id) {
        return this.createErrorResponse(
          'VALIDATION_ERROR',
          'Project ID is required',
          400
        );
      }

      // Validate project ID format
      try {
        new ProjectId(id);
      } catch (error) {
        return this.createErrorResponse(
          'VALIDATION_ERROR',
          'Invalid project ID format',
          400
        );
      }

      // For now, return mock data
      // In a full implementation, you would use a GetProjectByIdUseCase
      const mockProject = {
        id,
        name: '서울 태양광 발전소 1호',
        description: '서울시 강남구에 위치한 태양광 발전소입니다. 최신 태양광 패널을 사용하여 높은 효율을 자랑합니다.',
        location: '서울시 강남구 테헤란로 123',
        address: {
          street: '테헤란로 123',
          city: '서울시 강남구',
          zipCode: '06142',
          coordinates: {
            lat: 37.5665,
            lng: 127.0780
          }
        },
        capacity: 100.5,
        targetAmount: 1000000000,
        currentAmount: 750000000,
        remainingAmount: 250000000,
        fundingProgress: 75,
        status: 'RECRUITING',
        expectedReturnRate: 5.2,
        investmentPeriodMonths: 24,
        investorCount: 15,
        startDate: new Date('2024-01-01'),
        endDate: new Date('2024-12-31'),
        constructionStartDate: new Date('2024-02-01'),
        operationStartDate: new Date('2024-06-01'),
        images: [
          'https://example.com/project1-1.jpg',
          'https://example.com/project1-2.jpg'
        ],
        documents: [
          {
            name: '사업계획서',
            url: 'https://example.com/business-plan.pdf'
          }
        ],
        createdAt: new Date('2023-12-01'),
        updatedAt: new Date()
      };

      return NextResponse.json({
        success: true,
        data: mockProject,
        timestamp: new Date()
      });

    } catch (error) {
      console.error('Error getting project by ID:', error);
      return this.createErrorResponse(
        'SYSTEM_ERROR',
        'Failed to get project',
        500,
        error
      );
    }
  }

  /**
   * Create new project (admin only)
   * POST /api/projects
   */
  async createProject(request: NextRequest): Promise<NextResponse> {
    try {
      // Validate authentication and admin authorization
      const auth = await this.validateAuth(request);
      if (!auth.isValid) {
        return this.createErrorResponse(
          'AUTHENTICATION_ERROR',
          'Authentication required',
          401
        );
      }

      if (!auth.isAdmin) {
        return this.createErrorResponse(
          'AUTHORIZATION_ERROR',
          'Admin access required',
          403
        );
      }

      const body = await request.json();
      
      // Validate required fields
      const { 
        name, 
        description, 
        location, 
        capacity, 
        targetAmount, 
        expectedReturnRate,
        investmentPeriodMonths,
        startDate,
        endDate
      } = body;

      if (!name || !description || !location || !capacity || !targetAmount || 
          !expectedReturnRate || !investmentPeriodMonths || !startDate || !endDate) {
        return this.createErrorResponse(
          'VALIDATION_ERROR',
          'Missing required fields',
          400
        );
      }

      // Validate data types and ranges
      if (typeof capacity !== 'number' || capacity <= 0) {
        return this.createErrorResponse(
          'VALIDATION_ERROR',
          'Capacity must be a positive number',
          400
        );
      }

      if (typeof targetAmount !== 'number' || targetAmount <= 0) {
        return this.createErrorResponse(
          'VALIDATION_ERROR',
          'Target amount must be a positive number',
          400
        );
      }

      if (typeof expectedReturnRate !== 'number' || expectedReturnRate <= 0 || expectedReturnRate > 20) {
        return this.createErrorResponse(
          'VALIDATION_ERROR',
          'Expected return rate must be between 0 and 20',
          400
        );
      }

      // Validate dates
      const start = new Date(startDate);
      const end = new Date(endDate);
      
      if (start >= end) {
        return this.createErrorResponse(
          'VALIDATION_ERROR',
          'Start date must be before end date',
          400
        );
      }

      // For now, return mock response
      // In a full implementation, you would use a CreateProjectUseCase
      const newProject = {
        id: `project-${Date.now()}`,
        name,
        description,
        location,
        capacity,
        targetAmount,
        currentAmount: 0,
        fundingProgress: 0,
        status: 'DRAFT',
        expectedReturnRate,
        investmentPeriodMonths,
        investorCount: 0,
        startDate: start,
        endDate: end,
        createdAt: new Date(),
        updatedAt: new Date(),
        createdBy: auth.userId
      };

      return NextResponse.json({
        success: true,
        data: newProject,
        message: 'Project created successfully',
        timestamp: new Date()
      }, { status: 201 });

    } catch (error) {
      console.error('Error creating project:', error);
      return this.createErrorResponse(
        'SYSTEM_ERROR',
        'Failed to create project',
        500,
        error
      );
    }
  }

  /**
   * Update project (admin only)
   * PUT /api/projects/[id]
   */
  async updateProject(request: NextRequest, params: { id: string }): Promise<NextResponse> {
    try {
      const { id } = params;

      if (!id) {
        return this.createErrorResponse(
          'VALIDATION_ERROR',
          'Project ID is required',
          400
        );
      }

      // Validate authentication and admin authorization
      const auth = await this.validateAuth(request);
      if (!auth.isValid) {
        return this.createErrorResponse(
          'AUTHENTICATION_ERROR',
          'Authentication required',
          401
        );
      }

      if (!auth.isAdmin) {
        return this.createErrorResponse(
          'AUTHORIZATION_ERROR',
          'Admin access required',
          403
        );
      }

      const body = await request.json();

      // For now, return mock response
      // In a full implementation, you would use an UpdateProjectUseCase
      const updatedProject = {
        id,
        ...body,
        updatedAt: new Date(),
        updatedBy: auth.userId
      };

      return NextResponse.json({
        success: true,
        data: updatedProject,
        message: 'Project updated successfully',
        timestamp: new Date()
      });

    } catch (error) {
      console.error('Error updating project:', error);
      return this.createErrorResponse(
        'SYSTEM_ERROR',
        'Failed to update project',
        500,
        error
      );
    }
  }

  /**
   * Get project statistics
   * GET /api/projects/stats
   */
  async getProjectStats(request: NextRequest): Promise<NextResponse> {
    try {
      // For now, return mock statistics
      // In a full implementation, you would use a GetProjectStatsUseCase
      const stats = {
        totalProjects: 25,
        activeProjects: 15,
        completedProjects: 8,
        draftProjects: 2,
        totalCapacity: 2500.5,
        totalInvestmentAmount: 25000000000,
        totalInvestors: 450,
        averageReturnRate: 5.1
      };

      return NextResponse.json({
        success: true,
        data: stats,
        timestamp: new Date()
      });

    } catch (error) {
      console.error('Error getting project statistics:', error);
      return this.createErrorResponse(
        'SYSTEM_ERROR',
        'Failed to get project statistics',
        500,
        error
      );
    }
  }

  /**
   * Create standardized error response
   */
  private createErrorResponse(
    code: string,
    message: string,
    status: number,
    error?: any
  ): NextResponse {
    return NextResponse.json(
      {
        success: false,
        error: {
          code,
          message,
          details: process.env.NODE_ENV === 'development' ? error : undefined
        },
        timestamp: new Date()
      },
      { status }
    );
  }

  /**
   * Extract user information from request
   */
  private async extractUserInfo(request: NextRequest): Promise<{
    userId: string | null;
    isAdmin: boolean;
  }> {
    try {
      // This would typically extract user info from JWT token or session
      // For now, return null - implement based on your auth system
      const token = request.cookies.get('accessToken')?.value;
      
      if (!token) {
        return { userId: null, isAdmin: false };
      }

      // Verify token and extract user info
      // This is a placeholder - implement based on your auth system
      return { userId: null, isAdmin: false };
    } catch (error) {
      console.error('Error extracting user info:', error);
      return { userId: null, isAdmin: false };
    }
  }

  /**
   * Validate authentication and authorization
   */
  private async validateAuth(request: NextRequest): Promise<{
    isValid: boolean;
    userId?: string;
    isAdmin: boolean;
  }> {
    const userInfo = await this.extractUserInfo(request);
    
    return {
      isValid: userInfo.userId !== null,
      userId: userInfo.userId || undefined,
      isAdmin: userInfo.isAdmin
    };
  }
}