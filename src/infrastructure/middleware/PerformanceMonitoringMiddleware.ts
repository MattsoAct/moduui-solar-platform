/**
 * Performance Monitoring Middleware
 * 
 * Monitors repository query performance and provides optimization insights
 */

import { queryPerformanceMonitor } from '../../lib/databaseOptimization';

export interface RepositoryMethod {
  (...args: any[]): Promise<any>;
}

/**
 * Performance monitoring decorator for repository methods
 */
export function MonitorPerformance(methodName: string) {
  return function (target: any, propertyKey: string, descriptor: PropertyDescriptor) {
    const originalMethod = descriptor.value;

    descriptor.value = async function (...args: any[]) {
      const startTime = Date.now();
      const fullMethodName = `${target.constructor.name}.${methodName}`;

      try {
        const result = await originalMethod.apply(this, args);
        const executionTime = Date.now() - startTime;
        
        // Record performance metrics
        queryPerformanceMonitor.recordQuery(fullMethodName, executionTime);
        
        // Log slow queries
        if (executionTime > 1000) {
          console.warn(`Slow query detected: ${fullMethodName} took ${executionTime}ms`);
        }
        
        return result;
      } catch (error) {
        const executionTime = Date.now() - startTime;
        queryPerformanceMonitor.recordQuery(`${fullMethodName}_ERROR`, executionTime);
        throw error;
      }
    };

    return descriptor;
  };
}

/**
 * Repository performance wrapper
 */
export class PerformanceMonitoredRepository<T> {
  constructor(private readonly repository: T) {
    return this.createProxy();
  }

  private createProxy(): T {
    return new Proxy(this.repository as any, {
      get: (target, prop) => {
        const originalMethod = target[prop];
        
        if (typeof originalMethod === 'function') {
          return async (...args: any[]) => {
            const startTime = Date.now();
            const methodName = `${target.constructor.name}.${String(prop)}`;

            try {
              const result = await originalMethod.apply(target, args);
              const executionTime = Date.now() - startTime;
              
              queryPerformanceMonitor.recordQuery(methodName, executionTime);
              
              if (executionTime > 1000) {
                console.warn(`Slow query: ${methodName} took ${executionTime}ms`);
              }
              
              return result;
            } catch (error) {
              const executionTime = Date.now() - startTime;
              queryPerformanceMonitor.recordQuery(`${methodName}_ERROR`, executionTime);
              throw error;
            }
          };
        }
        
        return originalMethod;
      }
    });
  }
}

/**
 * Query cache for frequently accessed data
 */
export class QueryCache {
  private cache = new Map<string, { data: any; timestamp: number; ttl: number }>();
  private readonly defaultTTL = 5 * 60 * 1000; // 5 minutes

  /**
   * Get cached result or execute query
   */
  async getOrSet<T>(
    key: string,
    queryFn: () => Promise<T>,
    ttl: number = this.defaultTTL
  ): Promise<T> {
    const cached = this.cache.get(key);
    
    if (cached && Date.now() - cached.timestamp < cached.ttl) {
      return cached.data;
    }

    const result = await queryFn();
    this.cache.set(key, {
      data: result,
      timestamp: Date.now(),
      ttl
    });

    return result;
  }

  /**
   * Invalidate cache entries by pattern
   */
  invalidate(pattern: string): void {
    for (const key of this.cache.keys()) {
      if (key.includes(pattern)) {
        this.cache.delete(key);
      }
    }
  }

  /**
   * Clear all cache
   */
  clear(): void {
    this.cache.clear();
  }

  /**
   * Get cache statistics
   */
  getStats(): {
    size: number;
    hitRate: number;
    entries: Array<{ key: string; age: number; size: number }>;
  } {
    const entries = Array.from(this.cache.entries()).map(([key, value]) => ({
      key,
      age: Date.now() - value.timestamp,
      size: JSON.stringify(value.data).length
    }));

    return {
      size: this.cache.size,
      hitRate: 0, // Would need to track hits/misses
      entries
    };
  }
}

/**
 * Connection pool monitoring
 */
export class ConnectionPoolMonitor {
  private metrics = {
    activeConnections: 0,
    totalConnections: 0,
    waitingQueries: 0,
    averageQueryTime: 0,
    slowQueries: 0
  };

  /**
   * Record connection usage
   */
  recordConnection(isActive: boolean): void {
    if (isActive) {
      this.metrics.activeConnections++;
    } else {
      this.metrics.activeConnections = Math.max(0, this.metrics.activeConnections - 1);
    }
    this.metrics.totalConnections++;
  }

  /**
   * Record query metrics
   */
  recordQuery(executionTime: number): void {
    this.metrics.averageQueryTime = 
      (this.metrics.averageQueryTime + executionTime) / 2;
    
    if (executionTime > 1000) {
      this.metrics.slowQueries++;
    }
  }

  /**
   * Get current metrics
   */
  getMetrics(): typeof this.metrics {
    return { ...this.metrics };
  }

  /**
   * Reset metrics
   */
  reset(): void {
    this.metrics = {
      activeConnections: 0,
      totalConnections: 0,
      waitingQueries: 0,
      averageQueryTime: 0,
      slowQueries: 0
    };
  }
}

/**
 * Database health checker
 */
export class DatabaseHealthChecker {
  constructor(private readonly prisma: any) {}

  /**
   * Check database connectivity and performance
   */
  async checkHealth(): Promise<{
    isHealthy: boolean;
    responseTime: number;
    connectionCount: number;
    slowQueries: number;
    recommendations: string[];
  }> {
    const startTime = Date.now();
    const recommendations: string[] = [];

    try {
      // Test basic connectivity
      await this.prisma.$queryRaw`SELECT 1`;
      const responseTime = Date.now() - startTime;

      // Get connection count
      const connectionResult = await this.prisma.$queryRaw`
        SELECT count(*) as count FROM pg_stat_activity WHERE state = 'active'
      ` as [{ count: number }];
      
      const connectionCount = Number(connectionResult[0].count);

      // Check for slow queries
      const slowQueryResult = await this.prisma.$queryRaw`
        SELECT count(*) as count 
        FROM pg_stat_statements 
        WHERE mean_exec_time > 1000
      ` as [{ count: number }];
      
      const slowQueries = Number(slowQueryResult[0].count || 0);

      // Generate recommendations
      if (responseTime > 100) {
        recommendations.push('Database response time is high - consider connection pooling');
      }
      
      if (connectionCount > 50) {
        recommendations.push('High connection count detected - review connection management');
      }
      
      if (slowQueries > 10) {
        recommendations.push('Multiple slow queries detected - review query optimization');
      }

      return {
        isHealthy: responseTime < 1000 && connectionCount < 100,
        responseTime,
        connectionCount,
        slowQueries,
        recommendations
      };
    } catch (error) {
      return {
        isHealthy: false,
        responseTime: Date.now() - startTime,
        connectionCount: 0,
        slowQueries: 0,
        recommendations: ['Database connection failed - check connectivity']
      };
    }
  }
}

// Export singleton instances
export const queryCache = new QueryCache();
export const connectionPoolMonitor = new ConnectionPoolMonitor();