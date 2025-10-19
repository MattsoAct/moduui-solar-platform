import { prismaManager } from './PrismaManager';
import { HEALTH_CHECK_CONFIG, METRICS_CONFIG } from './config';

/**
 * Database Health Monitor
 * Monitors database connection health and collects metrics
 */
export class DatabaseHealthMonitor {
  private static instance: DatabaseHealthMonitor;
  private healthCheckInterval?: NodeJS.Timeout;
  private metricsInterval?: NodeJS.Timeout;
  private isMonitoring = false;
  
  // Health metrics
  private healthHistory: Array<{
    timestamp: Date;
    connected: boolean;
    responseTime: number;
    error?: string;
  }> = [];

  // Connection metrics
  private connectionMetrics: Array<{
    timestamp: Date;
    activeConnections: number;
    idleConnections: number;
    totalConnections: number;
  }> = [];

  private constructor() {}

  /**
   * Get singleton instance
   */
  public static getInstance(): DatabaseHealthMonitor {
    if (!DatabaseHealthMonitor.instance) {
      DatabaseHealthMonitor.instance = new DatabaseHealthMonitor();
    }
    return DatabaseHealthMonitor.instance;
  }

  /**
   * Start monitoring
   */
  public startMonitoring(): void {
    if (this.isMonitoring) {
      return;
    }

    console.log('Starting database health monitoring...');
    
    // Start health checks
    this.healthCheckInterval = setInterval(
      () => this.performHealthCheck(),
      HEALTH_CHECK_CONFIG.interval
    );

    // Start metrics collection if enabled
    if (METRICS_CONFIG.enabled) {
      this.metricsInterval = setInterval(
        () => this.collectMetrics(),
        METRICS_CONFIG.collectInterval
      );
    }

    this.isMonitoring = true;
    
    // Perform initial checks
    this.performHealthCheck();
    if (METRICS_CONFIG.enabled) {
      this.collectMetrics();
    }
  }

  /**
   * Stop monitoring
   */
  public stopMonitoring(): void {
    if (!this.isMonitoring) {
      return;
    }

    console.log('Stopping database health monitoring...');

    if (this.healthCheckInterval) {
      clearInterval(this.healthCheckInterval);
      this.healthCheckInterval = undefined;
    }

    if (this.metricsInterval) {
      clearInterval(this.metricsInterval);
      this.metricsInterval = undefined;
    }

    this.isMonitoring = false;
  }

  /**
   * Perform health check
   */
  private async performHealthCheck(): Promise<void> {
    try {
      const healthResult = await prismaManager.healthCheck();
      
      const healthRecord = {
        timestamp: new Date(),
        connected: healthResult.connected,
        responseTime: healthResult.responseTime,
        error: healthResult.error,
      };

      this.healthHistory.push(healthRecord);
      
      // Keep only recent history
      if (this.healthHistory.length > METRICS_CONFIG.historySize) {
        this.healthHistory = this.healthHistory.slice(-METRICS_CONFIG.historySize);
      }

      // Log health issues
      if (!healthResult.connected) {
        console.error('Database health check failed:', healthResult.error);
      } else if (healthResult.responseTime > 1000) {
        console.warn(`Database response time is high: ${healthResult.responseTime}ms`);
      }

    } catch (error) {
      console.error('Health check error:', error);
      
      this.healthHistory.push({
        timestamp: new Date(),
        connected: false,
        responseTime: 0,
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }

  /**
   * Collect connection metrics
   */
  private async collectMetrics(): Promise<void> {
    try {
      const connectionStats = await prismaManager.getConnectionStats();
      
      const metricsRecord = {
        timestamp: new Date(),
        ...connectionStats,
      };

      this.connectionMetrics.push(metricsRecord);
      
      // Keep only recent metrics
      if (this.connectionMetrics.length > METRICS_CONFIG.historySize) {
        this.connectionMetrics = this.connectionMetrics.slice(-METRICS_CONFIG.historySize);
      }

      // Log connection pool warnings
      if (connectionStats.activeConnections > connectionStats.totalConnections * 0.8) {
        console.warn('High database connection usage:', connectionStats);
      }

    } catch (error) {
      console.error('Metrics collection error:', error);
    }
  }

  /**
   * Get current health status
   */
  public getCurrentHealth(): {
    connected: boolean;
    responseTime: number;
    error?: string;
    lastCheck: Date;
  } {
    const latest = this.healthHistory[this.healthHistory.length - 1];
    
    if (!latest) {
      return {
        connected: false,
        responseTime: 0,
        error: 'No health data available',
        lastCheck: new Date(),
      };
    }

    return {
      connected: latest.connected,
      responseTime: latest.responseTime,
      error: latest.error,
      lastCheck: latest.timestamp,
    };
  }

  /**
   * Get health history
   */
  public getHealthHistory(limit?: number): typeof this.healthHistory {
    if (limit) {
      return this.healthHistory.slice(-limit);
    }
    return [...this.healthHistory];
  }

  /**
   * Get connection metrics
   */
  public getConnectionMetrics(limit?: number): typeof this.connectionMetrics {
    if (limit) {
      return this.connectionMetrics.slice(-limit);
    }
    return [...this.connectionMetrics];
  }

  /**
   * Get health statistics
   */
  public getHealthStatistics(): {
    uptime: number;
    totalChecks: number;
    successfulChecks: number;
    failedChecks: number;
    averageResponseTime: number;
    maxResponseTime: number;
    minResponseTime: number;
  } {
    if (this.healthHistory.length === 0) {
      return {
        uptime: 0,
        totalChecks: 0,
        successfulChecks: 0,
        failedChecks: 0,
        averageResponseTime: 0,
        maxResponseTime: 0,
        minResponseTime: 0,
      };
    }

    const successfulChecks = this.healthHistory.filter(h => h.connected).length;
    const failedChecks = this.healthHistory.length - successfulChecks;
    const responseTimes = this.healthHistory
      .filter(h => h.connected)
      .map(h => h.responseTime);

    const averageResponseTime = responseTimes.length > 0
      ? responseTimes.reduce((sum, time) => sum + time, 0) / responseTimes.length
      : 0;

    return {
      uptime: successfulChecks / this.healthHistory.length,
      totalChecks: this.healthHistory.length,
      successfulChecks,
      failedChecks,
      averageResponseTime: Math.round(averageResponseTime),
      maxResponseTime: Math.max(...responseTimes, 0),
      minResponseTime: Math.min(...responseTimes, 0),
    };
  }

  /**
   * Get connection statistics
   */
  public getConnectionStatistics(): {
    averageActiveConnections: number;
    maxActiveConnections: number;
    averageIdleConnections: number;
    maxIdleConnections: number;
    averageTotalConnections: number;
    maxTotalConnections: number;
  } {
    if (this.connectionMetrics.length === 0) {
      return {
        averageActiveConnections: 0,
        maxActiveConnections: 0,
        averageIdleConnections: 0,
        maxIdleConnections: 0,
        averageTotalConnections: 0,
        maxTotalConnections: 0,
      };
    }

    const activeConnections = this.connectionMetrics.map(m => m.activeConnections);
    const idleConnections = this.connectionMetrics.map(m => m.idleConnections);
    const totalConnections = this.connectionMetrics.map(m => m.totalConnections);

    return {
      averageActiveConnections: Math.round(
        activeConnections.reduce((sum, count) => sum + count, 0) / activeConnections.length
      ),
      maxActiveConnections: Math.max(...activeConnections),
      averageIdleConnections: Math.round(
        idleConnections.reduce((sum, count) => sum + count, 0) / idleConnections.length
      ),
      maxIdleConnections: Math.max(...idleConnections),
      averageTotalConnections: Math.round(
        totalConnections.reduce((sum, count) => sum + count, 0) / totalConnections.length
      ),
      maxTotalConnections: Math.max(...totalConnections),
    };
  }

  /**
   * Check if database is healthy
   */
  public isHealthy(): boolean {
    const currentHealth = this.getCurrentHealth();
    return currentHealth.connected && currentHealth.responseTime < 5000;
  }

  /**
   * Get monitoring status
   */
  public isMonitoringActive(): boolean {
    return this.isMonitoring;
  }

  /**
   * Reset metrics (useful for testing)
   */
  public resetMetrics(): void {
    this.healthHistory = [];
    this.connectionMetrics = [];
  }
}

// Export singleton instance
export const databaseHealthMonitor = DatabaseHealthMonitor.getInstance();