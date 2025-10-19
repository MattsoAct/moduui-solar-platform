import { prismaManager } from './PrismaManager';
import { databaseHealthMonitor } from './HealthMonitor';
import { getDatabaseConfig, validateDatabaseConfig } from './config';

/**
 * Database Initialization
 * Handles database setup, connection, and monitoring
 */
export class DatabaseInitializer {
  private static initialized = false;

  /**
   * Initialize database connection and monitoring
   */
  public static async initialize(): Promise<void> {
    if (DatabaseInitializer.initialized) {
      console.log('Database already initialized');
      return;
    }

    console.log('Initializing database...');

    try {
      // Validate configuration
      const dbConfig = getDatabaseConfig();
      validateDatabaseConfig(dbConfig);
      console.log('Database configuration validated');

      // Connect to database
      await prismaManager.connect();
      console.log('Database connection established');

      // Start health monitoring
      databaseHealthMonitor.startMonitoring();
      console.log('Database health monitoring started');

      // Set up graceful shutdown handlers
      DatabaseInitializer.setupShutdownHandlers();

      DatabaseInitializer.initialized = true;
      console.log('Database initialization completed');

    } catch (error) {
      console.error('Database initialization failed:', error);
      throw error;
    }
  }

  /**
   * Setup graceful shutdown handlers
   */
  private static setupShutdownHandlers(): void {
    const shutdown = async (signal: string) => {
      console.log(`Received ${signal}, shutting down database...`);
      
      try {
        // Stop health monitoring
        databaseHealthMonitor.stopMonitoring();
        
        // Disconnect from database
        await prismaManager.shutdown();
        
        console.log('Database shutdown completed');
        process.exit(0);
      } catch (error) {
        console.error('Error during database shutdown:', error);
        process.exit(1);
      }
    };

    // Handle different shutdown signals
    process.on('SIGTERM', () => shutdown('SIGTERM'));
    process.on('SIGINT', () => shutdown('SIGINT'));
    process.on('SIGUSR2', () => shutdown('SIGUSR2')); // Nodemon restart

    // Handle uncaught exceptions
    process.on('uncaughtException', async (error) => {
      console.error('Uncaught exception:', error);
      try {
        await prismaManager.shutdown();
      } catch (shutdownError) {
        console.error('Error during emergency shutdown:', shutdownError);
      }
      process.exit(1);
    });

    // Handle unhandled promise rejections
    process.on('unhandledRejection', async (reason, promise) => {
      console.error('Unhandled rejection at:', promise, 'reason:', reason);
      try {
        await prismaManager.shutdown();
      } catch (shutdownError) {
        console.error('Error during emergency shutdown:', shutdownError);
      }
      process.exit(1);
    });
  }

  /**
   * Check if database is initialized
   */
  public static isInitialized(): boolean {
    return DatabaseInitializer.initialized;
  }

  /**
   * Get database status
   */
  public static async getStatus(): Promise<{
    initialized: boolean;
    connected: boolean;
    healthy: boolean;
    monitoring: boolean;
    connectionStats?: any;
    healthStats?: any;
  }> {
    const initialized = DatabaseInitializer.initialized;
    const connected = prismaManager.isConnectedToDatabase();
    const healthy = databaseHealthMonitor.isHealthy();
    const monitoring = databaseHealthMonitor.isMonitoringActive();

    let connectionStats;
    let healthStats;

    if (connected) {
      try {
        connectionStats = await prismaManager.getConnectionStats();
        healthStats = databaseHealthMonitor.getHealthStatistics();
      } catch (error) {
        console.error('Error getting database status:', error);
      }
    }

    return {
      initialized,
      connected,
      healthy,
      monitoring,
      connectionStats,
      healthStats,
    };
  }

  /**
   * Perform database migration check
   */
  public static async checkMigrations(): Promise<{
    pending: boolean;
    migrations: string[];
  }> {
    try {
      // This would typically check for pending migrations
      // For now, we'll return a simple status
      return {
        pending: false,
        migrations: [],
      };
    } catch (error) {
      console.error('Error checking migrations:', error);
      return {
        pending: true,
        migrations: [],
      };
    }
  }

  /**
   * Reset database (useful for testing)
   */
  public static async reset(): Promise<void> {
    console.log('Resetting database...');

    try {
      // Stop monitoring
      databaseHealthMonitor.stopMonitoring();
      databaseHealthMonitor.resetMetrics();

      // Reset Prisma manager
      await prismaManager.reset();

      DatabaseInitializer.initialized = false;
      console.log('Database reset completed');
    } catch (error) {
      console.error('Error resetting database:', error);
      throw error;
    }
  }
}

/**
 * Initialize database on module load (for Next.js)
 */
if (typeof window === 'undefined') {
  // Only initialize on server side
  DatabaseInitializer.initialize().catch(error => {
    console.error('Failed to initialize database on startup:', error);
  });
}

// Export for manual initialization
export const initializeDatabase = DatabaseInitializer.initialize;
export const getDatabaseStatus = DatabaseInitializer.getStatus;
export const resetDatabase = DatabaseInitializer.reset;