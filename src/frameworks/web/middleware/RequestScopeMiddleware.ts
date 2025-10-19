import { NextRequest, NextResponse } from 'next/server';
import { randomUUID } from 'crypto';
import { container } from '../di/EnhancedContainer';

/**
 * Request Scope Middleware
 * Manages request-scoped dependency injection and cleanup
 */
export class RequestScopeMiddleware {
  /**
   * Wrap a handler function with request scoping
   */
  public static withRequestScope<T extends any[]>(
    handler: (request: NextRequest, ...args: T) => Promise<NextResponse>
  ) {
    return async (request: NextRequest, ...args: T): Promise<NextResponse> => {
      const requestId = randomUUID();
      
      // Add request ID to headers for tracing
      const headers = new Headers();
      headers.set('X-Request-ID', requestId);
      
      try {
        // Start request scope
        container.startRequestScope(requestId);
        
        // Add request metadata
        const startTime = Date.now();
        
        // Execute handler
        const response = await handler(request, ...args);
        
        // Add performance headers
        const duration = Date.now() - startTime;
        response.headers.set('X-Request-ID', requestId);
        response.headers.set('X-Response-Time', `${duration}ms`);
        
        return response;
        
      } catch (error) {
        console.error(`Request ${requestId} failed:`, error);
        
        // Return standardized error response
        return NextResponse.json(
          {
            success: false,
            error: {
              code: 'SYSTEM_ERROR',
              message: 'Internal server error',
              requestId,
              details: process.env.NODE_ENV === 'development' ? error : undefined
            },
            timestamp: new Date()
          },
          { 
            status: 500,
            headers: {
              'X-Request-ID': requestId
            }
          }
        );
        
      } finally {
        // Cleanup request scope
        try {
          container.endRequestScope(requestId);
        } catch (cleanupError) {
          console.error(`Failed to cleanup request scope ${requestId}:`, cleanupError);
        }
      }
    };
  }

  /**
   * Create a controller factory with automatic request scoping
   */
  public static createControllerFactory<T>(
    controllerFactory: (requestId: string) => T
  ) {
    return (request: NextRequest): T => {
      const requestId = request.headers.get('X-Request-ID') || randomUUID();
      return controllerFactory(requestId);
    };
  }

  /**
   * Health check middleware
   */
  public static async healthCheck(request: NextRequest): Promise<NextResponse> {
    const requestId = randomUUID();
    
    try {
      const health = await container.healthCheck();
      
      return NextResponse.json({
        success: true,
        data: {
          status: health.healthy ? 'healthy' : 'unhealthy',
          services: health.services,
          container: container.getStatistics(),
          timestamp: new Date()
        }
      }, {
        status: health.healthy ? 200 : 503,
        headers: {
          'X-Request-ID': requestId
        }
      });
      
    } catch (error) {
      return NextResponse.json({
        success: false,
        error: {
          code: 'HEALTH_CHECK_FAILED',
          message: 'Health check failed',
          requestId,
          details: process.env.NODE_ENV === 'development' ? error : undefined
        },
        timestamp: new Date()
      }, {
        status: 503,
        headers: {
          'X-Request-ID': requestId
        }
      });
    }
  }

  /**
   * Metrics middleware
   */
  public static async metrics(request: NextRequest): Promise<NextResponse> {
    const requestId = randomUUID();
    
    try {
      const stats = container.getStatistics();
      const services = container.getRegisteredServices();
      
      const serviceMetrics = services.map(serviceName => ({
        name: serviceName,
        metadata: container.getServiceMetadata(serviceName)
      }));
      
      return NextResponse.json({
        success: true,
        data: {
          container: stats,
          services: serviceMetrics,
          timestamp: new Date()
        }
      }, {
        headers: {
          'X-Request-ID': requestId
        }
      });
      
    } catch (error) {
      return NextResponse.json({
        success: false,
        error: {
          code: 'METRICS_FAILED',
          message: 'Failed to get metrics',
          requestId,
          details: process.env.NODE_ENV === 'development' ? error : undefined
        },
        timestamp: new Date()
      }, {
        status: 500,
        headers: {
          'X-Request-ID': requestId
        }
      });
    }
  }
}

/**
 * Convenience function for wrapping API handlers
 */
export function withRequestScope<T extends any[]>(
  handler: (request: NextRequest, ...args: T) => Promise<NextResponse>
) {
  return RequestScopeMiddleware.withRequestScope(handler);
}

/**
 * Convenience function for creating controller factories
 */
export function createControllerFactory<T>(
  controllerFactory: (requestId: string) => T
) {
  return RequestScopeMiddleware.createControllerFactory(controllerFactory);
}