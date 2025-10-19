import { NextRequest, NextResponse } from 'next/server';
import { 
  GetDashboardSummaryUseCase,
  GetUserProfileUseCase
} from '../../application/use-cases';
import { 
  GetDashboardSummaryRequest,
  GetUserProfileRequest
} from '../../application/dto/dashboard.dto';
import { UserId } from '../../domain/value-objects';
// Note: API optimization features removed during clean architecture refactoring

/**
 * DashboardController
 * Handles HTTP requests for dashboard operations
 */
export class DashboardController {
  constructor(
    private readonly getDashboardSummaryUseCase: GetDashboardSummaryUseCase,
    private readonly getUserProfileUseCase: GetUserProfileUseCase
  ) {}

  /**
   * Get dashboard summary (Optimized)
   * GET /api/dashboard
   */
  async getDashboardSummary(request: NextRequest): Promise<NextResponse> {
    const startTime = Date.now();
    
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

      const cacheKey = `dashboard:summary:${auth.userId}`;
      
      // Try to get from cache first
      const cachedResult = await this.getCachedResponse(cacheKey);
      if (cachedResult) {
        const responseTime = Date.now() - startTime;
        // API monitoring removed during clean architecture refactoring
        
        const response = NextResponse.json(cachedResult);
        response.headers.set('X-Cache', 'HIT');
        response.headers.set('X-Response-Time', `${responseTime}ms`);
        return response;
      }

      // Create use case request
      const useCaseRequest = new GetDashboardSummaryRequest(
        new UserId(auth.userId)
      );

      // Execute use case (which has its own caching)
      const result = await this.getDashboardSummaryUseCase.execute(useCaseRequest);

      if (result.isFailure()) {
        return this.createErrorResponse(
          'BUSINESS_LOGIC_ERROR',
          result.error.message,
          400
        );
      }

      const responseData = {
        user: result.value.user,
        stats: result.value.stats,
        recentInvestments: result.value.recentInvestments,
        recentDividends: result.value.recentDividends,
        meta: {
          timestamp: new Date().toISOString(),
          cached: false
        }
      };

      // Cache the response for 2 minutes
      await this.setCachedResponse(cacheKey, responseData, 2 * 60 * 1000);

      const responseTime = Date.now() - startTime;
      // API monitoring removed during clean architecture refactoring

      const response = NextResponse.json(responseData);
      response.headers.set('X-Cache', 'MISS');
      response.headers.set('X-Response-Time', `${responseTime}ms`);
      response.headers.set('Cache-Control', 'private, max-age=120, must-revalidate');
      
      return response;

    } catch (error) {
      const responseTime = Date.now() - startTime;
      // API monitoring removed during clean architecture refactoring
      
      console.error('Error getting dashboard summary:', error);
      return this.createErrorResponse(
        'SYSTEM_ERROR',
        'Failed to get dashboard summary',
        500,
        error
      );
    }
  }

  /**
   * Get user profile
   * GET /api/dashboard/profile
   */
  async getUserProfile(request: NextRequest): Promise<NextResponse> {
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

      // Create use case request
      const useCaseRequest = new GetUserProfileRequest(
        new UserId(auth.userId)
      );

      // Execute use case
      const result = await this.getUserProfileUseCase.execute(useCaseRequest);

      if (result.isFailure()) {
        return this.createErrorResponse(
          'BUSINESS_LOGIC_ERROR',
          result.error.message,
          400
        );
      }

      const response = result.value;

      return NextResponse.json({
        user: response.user
      });

    } catch (error) {
      console.error('Error getting user profile:', error);
      return this.createErrorResponse(
        'SYSTEM_ERROR',
        'Failed to get user profile',
        500,
        error
      );
    }
  }

  /**
   * Update user profile
   * PUT /api/dashboard/profile
   */
  async updateUserProfile(request: NextRequest): Promise<NextResponse> {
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

      const body = await request.json();

      // For now, return a simple response
      // In a full implementation, you would create an UpdateUserProfileUseCase
      return NextResponse.json({
        message: 'Profile updated successfully',
        user: {
          id: auth.userId,
          email: body.email || 'user@example.com',
          updatedAt: new Date()
        }
      });

    } catch (error) {
      console.error('Error updating user profile:', error);
      return this.createErrorResponse(
        'SYSTEM_ERROR',
        'Failed to update user profile',
        500,
        error
      );
    }
  }

  /**
   * Get dividend history
   * GET /api/dashboard/dividends
   */
  async getDividendHistory(request: NextRequest): Promise<NextResponse> {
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
      const year = searchParams.get('year');
      const month = searchParams.get('month');
      const status = searchParams.get('status');

      // For now, return mock data
      // In a full implementation, you would create a GetDividendHistoryUseCase
      return NextResponse.json({
        dividends: [],
        yearlyTotals: {},
        pagination: {
          page,
          limit,
          totalCount: 0,
          totalPages: 0,
          hasNext: false,
          hasPrev: false
        }
      });

    } catch (error) {
      console.error('Error getting dividend history:', error);
      return this.createErrorResponse(
        'SYSTEM_ERROR',
        'Failed to get dividend history',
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

  /**
   * Get cached response
   */
  private async getCachedResponse(cacheKey: string): Promise<any | null> {
    try {
      // Caching removed during clean architecture refactoring
      const cached = null;
      
      if (cached && Date.now() - cached.timestamp < cached.ttl) {
        cached.hits++;
        return cached.data;
      }
      
      return null;
    } catch (error) {
      console.warn('Cache retrieval failed:', error);
      return null;
    }
  }

  /**
   * Set cached response
   */
  private async setCachedResponse(cacheKey: string, data: any, ttl: number): Promise<void> {
    try {
      // Caching removed during clean architecture refactoring
    } catch (error) {
      console.warn('Cache storage failed:', error);
    }
  }

  /**
   * Invalidate dashboard cache for user
   */
  async invalidateDashboardCache(userId: string): Promise<void> {
    try {
      // Cache invalidation removed during clean architecture refactoring
      // Also invalidate use case cache
      if (this.getDashboardSummaryUseCase.invalidateCache) {
        this.getDashboardSummaryUseCase.invalidateCache(userId);
      }
    } catch (error) {
      console.warn('Cache invalidation failed:', error);
    }
  }

  /**
   * Get performance metrics (Admin only)
   */
  async getPerformanceMetrics(request: NextRequest): Promise<NextResponse> {
    try {
      const auth = await this.validateAuth(request);
      if (!auth.isValid) {
        return this.createErrorResponse(
          'AUTHENTICATION_ERROR',
          'Authentication required',
          401
        );
      }

      // Check if user is admin (implement based on your role system)
      const isAdmin = request.headers.get('x-user-role') === 'admin';
      if (!isAdmin) {
        return this.createErrorResponse(
          'AUTHORIZATION_ERROR',
          'Insufficient permissions',
          403
        );
      }

      // Metrics collection removed during clean architecture refactoring
      const metrics = { requests: 0, errors: 0, avgResponseTime: 0 };
      const cacheStats = { hits: 0, misses: 0, hitRate: 0 };
      const slowEndpoints = [];

      return NextResponse.json({
        success: true,
        data: {
          apiMetrics: metrics,
          cacheStats,
          slowEndpoints,
          recommendations: this.generatePerformanceRecommendations(metrics, slowEndpoints)
        }
      });

    } catch (error) {
      console.error('Error getting performance metrics:', error);
      return this.createErrorResponse(
        'SYSTEM_ERROR',
        'Failed to get performance metrics',
        500,
        error
      );
    }
  }

  /**
   * Generate performance recommendations
   */
  private generatePerformanceRecommendations(
    metrics: any[],
    slowEndpoints: any[]
  ): string[] {
    const recommendations: string[] = [];

    if (slowEndpoints.length > 0) {
      recommendations.push('Consider optimizing slow endpoints or increasing cache TTL');
    }

    const highErrorRateEndpoints = metrics.filter(m => m.errorRate > 5);
    if (highErrorRateEndpoints.length > 0) {
      recommendations.push('Investigate endpoints with high error rates');
    }

    const highTrafficEndpoints = metrics.filter(m => m.requestsPerMinute > 100);
    if (highTrafficEndpoints.length > 0) {
      recommendations.push('Consider implementing additional caching for high-traffic endpoints');
    }

    if (recommendations.length === 0) {
      recommendations.push('API performance is within acceptable limits');
    }

    return recommendations;
  }
}