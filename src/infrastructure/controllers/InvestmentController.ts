import { NextRequest, NextResponse } from 'next/server';
import { 
  CreateInvestmentUseCase, 
  GetUserInvestmentsUseCase,
  GetInvestmentByIdUseCase,
  UpdateInvestmentStatusUseCase
} from '../../application/use-cases';
import { 
  CreateInvestmentRequest, 
  GetUserInvestmentsRequest,
  GetInvestmentByIdRequest,
  UpdateInvestmentStatusRequest
} from '../../application/dto/investment.dto';
import { UserId, ProjectId, Money, InvestmentType, InvestmentId } from '../../domain/value-objects';

/**
 * InvestmentController
 * Handles HTTP requests for investment operations
 */
export class InvestmentController {
  constructor(
    private readonly createInvestmentUseCase: CreateInvestmentUseCase,
    private readonly getUserInvestmentsUseCase: GetUserInvestmentsUseCase,
    private readonly getInvestmentByIdUseCase: GetInvestmentByIdUseCase,
    private readonly updateInvestmentStatusUseCase: UpdateInvestmentStatusUseCase
  ) {}

  /**
   * Create a new investment
   * POST /api/investments
   */
  async createInvestment(request: NextRequest): Promise<NextResponse> {
    try {
      const body = await request.json();
      
      // Validate required fields
      const { projectId, investmentAmount, investmentType, userId } = body;
      
      if (!projectId || !investmentAmount || !investmentType || !userId) {
        return this.createErrorResponse(
          'VALIDATION_ERROR',
          'Missing required fields: projectId, investmentAmount, investmentType, userId',
          400
        );
      }

      // Validate minimum investment amount
      if (investmentAmount < 100000) {
        return this.createErrorResponse(
          'VALIDATION_ERROR',
          'Minimum investment amount is 100,000 KRW',
          400
        );
      }

      // Create use case request
      const useCaseRequest = new CreateInvestmentRequest(
        new UserId(userId),
        new ProjectId(projectId),
        new Money(investmentAmount),
        InvestmentType.fromString(investmentType)
      );

      // Execute use case
      const result = await this.createInvestmentUseCase.execute(useCaseRequest);

      if (result.isFailure()) {
        return this.createErrorResponse(
          'BUSINESS_LOGIC_ERROR',
          result.error.message,
          400
        );
      }

      const response = result.value;

      return NextResponse.json({
        success: true,
        data: {
          investmentId: response.investmentId,
          status: response.status,
          amount: response.amount,
          expectedReturn: response.expectedReturn,
          createdAt: response.createdAt
        },
        timestamp: new Date()
      });

    } catch (error) {
      console.error('Error creating investment:', error);
      return this.createErrorResponse(
        'SYSTEM_ERROR',
        'Failed to create investment',
        500,
        error
      );
    }
  }

  /**
   * Get user investments
   * GET /api/investments?userId=xxx
   */
  async getUserInvestments(request: NextRequest): Promise<NextResponse> {
    try {
      const { searchParams } = new URL(request.url);
      const userId = searchParams.get('userId');
      const page = parseInt(searchParams.get('page') || '1');
      const limit = parseInt(searchParams.get('limit') || '10');
      const status = searchParams.get('status');

      if (!userId) {
        return this.createErrorResponse(
          'VALIDATION_ERROR',
          'userId parameter is required',
          400
        );
      }

      // Create use case request
      const useCaseRequest = new GetUserInvestmentsRequest(
        new UserId(userId),
        page,
        limit,
        status || undefined
      );

      // Execute use case
      const result = await this.getUserInvestmentsUseCase.execute(useCaseRequest);

      if (result.isFailure()) {
        return this.createErrorResponse(
          'BUSINESS_LOGIC_ERROR',
          result.error.message,
          400
        );
      }

      const response = result.value;

      return NextResponse.json({
        success: true,
        data: response.investments.map(investment => ({
          id: investment.id,
          projectId: investment.projectId,
          projectName: investment.projectName,
          amount: investment.amount,
          type: investment.type,
          status: investment.status,
          expectedReturn: investment.expectedReturn,
          createdAt: investment.createdAt,
          approvedAt: investment.approvedAt
        })),
        pagination: {
          page: response.page,
          limit: response.limit,
          total: response.total,
          totalPages: Math.ceil(response.total / response.limit)
        },
        timestamp: new Date()
      });

    } catch (error) {
      console.error('Error getting user investments:', error);
      return this.createErrorResponse(
        'SYSTEM_ERROR',
        'Failed to get user investments',
        500,
        error
      );
    }
  }

  /**
   * Get investment by ID
   * GET /api/investments/[id]
   */
  async getInvestmentById(request: NextRequest, params: { id: string }): Promise<NextResponse> {
    try {
      const { id } = params;

      if (!id) {
        return this.createErrorResponse(
          'VALIDATION_ERROR',
          'Investment ID is required',
          400
        );
      }

      // Create use case request
      const useCaseRequest = new GetInvestmentByIdRequest(
        new InvestmentId(id)
      );

      // Execute use case
      const result = await this.getInvestmentByIdUseCase.execute(useCaseRequest);

      if (result.isFailure()) {
        return this.createErrorResponse(
          'BUSINESS_LOGIC_ERROR',
          result.error.message,
          404
        );
      }

      const response = result.value;

      return NextResponse.json({
        success: true,
        data: {
          id: response.id,
          userId: response.userId,
          projectId: response.projectId,
          amount: response.amount,
          type: response.type,
          status: response.status,
          expectedReturn: response.expectedReturn,
          createdAt: response.createdAt,
          approvedAt: response.approvedAt
        },
        timestamp: new Date()
      });

    } catch (error) {
      console.error('Error getting investment by ID:', error);
      return this.createErrorResponse(
        'SYSTEM_ERROR',
        'Failed to get investment',
        500,
        error
      );
    }
  }

  /**
   * Update investment status
   * PATCH /api/investments/[id]/status
   */
  async updateInvestmentStatus(
    request: NextRequest, 
    params: { id: string }
  ): Promise<NextResponse> {
    try {
      const { id } = params;
      const body = await request.json();
      const { status } = body;

      if (!id || !status) {
        return this.createErrorResponse(
          'VALIDATION_ERROR',
          'Investment ID and status are required',
          400
        );
      }

      // Validate status
      if (!['APPROVED', 'CANCELLED', 'PENDING'].includes(status)) {
        return this.createErrorResponse(
          'VALIDATION_ERROR',
          'Invalid status. Must be APPROVED, CANCELLED, or PENDING',
          400
        );
      }

      // Create use case request
      const useCaseRequest = new UpdateInvestmentStatusRequest(
        new InvestmentId(id),
        status
      );

      // Execute use case
      const result = await this.updateInvestmentStatusUseCase.execute(useCaseRequest);

      if (result.isFailure()) {
        return this.createErrorResponse(
          'BUSINESS_LOGIC_ERROR',
          result.error.message,
          400
        );
      }

      const response = result.value;

      return NextResponse.json({
        success: true,
        data: {
          id: response.id,
          status: response.status,
          updatedAt: response.updatedAt
        },
        timestamp: new Date()
      });

    } catch (error) {
      console.error('Error updating investment status:', error);
      return this.createErrorResponse(
        'SYSTEM_ERROR',
        'Failed to update investment status',
        500,
        error
      );
    }
  }

  /**
   * Get investment statistics
   * GET /api/investments/stats
   */
  async getInvestmentStats(request: NextRequest): Promise<NextResponse> {
    try {
      const { searchParams } = new URL(request.url);
      const userId = searchParams.get('userId');

      // For now, return mock statistics
      // In a full implementation, you would create a GetInvestmentStatsUseCase
      const stats = {
        totalInvestments: 0,
        totalAmount: 0,
        activeInvestments: 0,
        totalReturns: 0,
        averageReturn: 0
      };

      return NextResponse.json({
        success: true,
        data: stats,
        timestamp: new Date()
      });

    } catch (error) {
      console.error('Error getting investment statistics:', error);
      return this.createErrorResponse(
        'SYSTEM_ERROR',
        'Failed to get investment statistics',
        500,
        error
      );
    }
  }

  /**
   * Get admin investments (for admin panel)
   * GET /api/admin/investments
   */
  async getAdminInvestments(request: NextRequest): Promise<NextResponse> {
    try {
      const { searchParams } = new URL(request.url);
      const status = searchParams.get('status');
      const page = parseInt(searchParams.get('page') || '1');
      const limit = parseInt(searchParams.get('limit') || '20');

      // Create use case request for admin investments
      const useCaseRequest = new GetUserInvestmentsRequest(
        new UserId('admin'), // Special admin user ID
        page,
        limit,
        status || undefined
      );

      // Execute use case
      const result = await this.getUserInvestmentsUseCase.execute(useCaseRequest);

      if (result.isFailure()) {
        return this.createErrorResponse(
          'BUSINESS_LOGIC_ERROR',
          result.error.message,
          400
        );
      }

      const response = result.value;

      return NextResponse.json({
        success: true,
        investments: response.investments.map(investment => ({
          id: investment.id,
          projectId: investment.projectId,
          projectName: investment.projectName,
          amount: investment.amount,
          type: investment.type,
          status: investment.status,
          expectedReturn: investment.expectedReturn,
          createdAt: investment.createdAt,
          approvedAt: investment.approvedAt
        })),
        pagination: {
          page: response.page,
          limit: response.limit,
          total: response.total,
          pages: Math.ceil(response.total / response.limit)
        },
        timestamp: new Date()
      });

    } catch (error) {
      console.error('Error getting admin investments:', error);
      return this.createErrorResponse(
        'SYSTEM_ERROR',
        'Failed to get admin investments',
        500,
        error
      );
    }
  }

  /**
   * Get dashboard investments (for user dashboard)
   * GET /api/dashboard/investments
   */
  async getDashboardInvestments(request: NextRequest): Promise<NextResponse> {
    try {
      // Extract user ID from authentication
      const auth = await this.validateAuth(request);
      if (!auth.isValid || !auth.userId) {
        return this.createErrorResponse(
          'AUTHENTICATION_ERROR',
          'Authentication required',
          401
        );
      }

      const { searchParams } = new URL(request.url);
      const page = parseInt(searchParams.get('page') || '1');
      const limit = parseInt(searchParams.get('limit') || '10');
      const status = searchParams.get('status');
      const projectId = searchParams.get('projectId');

      // Create use case request
      const useCaseRequest = new GetUserInvestmentsRequest(
        new UserId(auth.userId),
        page,
        limit,
        status || undefined
      );

      // Execute use case
      const result = await this.getUserInvestmentsUseCase.execute(useCaseRequest);

      if (result.isFailure()) {
        return this.createErrorResponse(
          'BUSINESS_LOGIC_ERROR',
          result.error.message,
          400
        );
      }

      const response = result.value;

      return NextResponse.json({
        investments: response.investments.map(investment => ({
          id: investment.id,
          project: {
            id: investment.projectId,
            name: investment.projectName
          },
          fixedContribution: investment.amount * 0.3, // Mock calculation
          memberLoan: investment.amount * 0.7, // Mock calculation
          totalAmount: investment.amount,
          expectedMonthlyReturn: investment.expectedReturn,
          investmentDate: investment.createdAt,
          status: investment.status,
          totalDividends: 0, // Would be calculated from dividend payments
          lastDividendDate: null,
          dividendCount: 0,
          createdAt: investment.createdAt
        })),
        pagination: {
          page: response.page,
          limit: response.limit,
          totalCount: response.total,
          totalPages: Math.ceil(response.total / response.limit),
          hasNext: page * limit < response.total,
          hasPrev: page > 1
        }
      });

    } catch (error) {
      console.error('Error getting dashboard investments:', error);
      return this.createErrorResponse(
        'SYSTEM_ERROR',
        'Failed to get dashboard investments',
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
   * Extract user ID from request (from token or session)
   */
  private async extractUserId(request: NextRequest): Promise<string | null> {
    try {
      // This would typically extract the user ID from JWT token or session
      // For now, return null - implement based on your auth system
      const token = request.cookies.get('accessToken')?.value;
      
      if (!token) {
        return null;
      }

      // Verify token and extract user ID
      // This is a placeholder - implement based on your auth system
      return null;
    } catch (error) {
      console.error('Error extracting user ID:', error);
      return null;
    }
  }

  /**
   * Validate authentication
   */
  private async validateAuth(request: NextRequest): Promise<{ isValid: boolean; userId?: string }> {
    const userId = await this.extractUserId(request);
    
    return {
      isValid: userId !== null,
      userId: userId || undefined
    };
  }
}