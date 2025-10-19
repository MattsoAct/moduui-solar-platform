import { PrismaClient, Prisma } from '@prisma/client';
import { config } from '../web/config';

/**
 * Prisma Manager
 * Handles database connection, pooling, and transaction management
 */
export class PrismaManager {
  private static instance: PrismaManager;
  private client: PrismaClient;
  private isConnected = false;
  private connectionPromise?: Promise<void>;

  private constructor() {
    this.client = this.createClient();
  }

  /**
   * Get singleton instance
   */
  public static getInstance(): PrismaManager {
    if (!PrismaManager.instance) {
      PrismaManager.instance = new PrismaManager();
    }
    return PrismaManager.instance;
  }

  /**
   * Create Prisma client with optimized configuration
   */
  private createClient(): PrismaClient {
    const logLevel: Prisma.LogLevel[] = config.env === 'development' 
      ? ['query', 'info', 'warn', 'error']
      : ['error'];

    return new PrismaClient({
      datasources: {
        db: {
          url: config.database.url,
        },
      },
      log: logLevel,
      errorFormat: 'pretty',
      // Connection pool configuration
      __internal: {
        engine: {
          // Connection pool settings
          connectionLimit: config.database.maxConnections,
          poolTimeout: config.database.connectionTimeout,
          // Query timeout
          queryTimeout: config.database.queryTimeout,
        },
      },
    });
  }

  /**
   * Get Prisma client instance
   */
  public getClient(): PrismaClient {
    return this.client;
  }

  /**
   * Connect to database
   */
  public async connect(): Promise<void> {
    if (this.isConnected) {
      return;
    }

    if (this.connectionPromise) {
      return this.connectionPromise;
    }

    this.connectionPromise = this.performConnect();
    return this.connectionPromise;
  }

  /**
   * Perform database connection
   */
  private async performConnect(): Promise<void> {
    try {
      await this.client.$connect();
      this.isConnected = true;
      console.log('Database connected successfully');

      // Test connection
      await this.client.$queryRaw`SELECT 1`;
      console.log('Database connection verified');

    } catch (error) {
      console.error('Failed to connect to database:', error);
      this.isConnected = false;
      this.connectionPromise = undefined;
      throw error;
    }
  }

  /**
   * Disconnect from database
   */
  public async disconnect(): Promise<void> {
    if (!this.isConnected) {
      return;
    }

    try {
      await this.client.$disconnect();
      this.isConnected = false;
      this.connectionPromise = undefined;
      console.log('Database disconnected successfully');
    } catch (error) {
      console.error('Error disconnecting from database:', error);
      throw error;
    }
  }

  /**
   * Check if connected to database
   */
  public isConnectedToDatabase(): boolean {
    return this.isConnected;
  }

  /**
   * Health check
   */
  public async healthCheck(): Promise<{
    connected: boolean;
    responseTime: number;
    error?: string;
  }> {
    const startTime = Date.now();

    try {
      await this.client.$queryRaw`SELECT 1`;
      const responseTime = Date.now() - startTime;

      return {
        connected: true,
        responseTime,
      };
    } catch (error) {
      const responseTime = Date.now() - startTime;

      return {
        connected: false,
        responseTime,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  /**
   * Execute transaction with retry logic
   */
  public async executeTransaction<T>(
    fn: (tx: Prisma.TransactionClient) => Promise<T>,
    options?: {
      maxWait?: number;
      timeout?: number;
      isolationLevel?: Prisma.TransactionIsolationLevel;
      retries?: number;
    }
  ): Promise<T> {
    const maxRetries = options?.retries || 3;
    let lastError: Error;

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        return await this.client.$transaction(fn, {
          maxWait: options?.maxWait || 5000,
          timeout: options?.timeout || 10000,
          isolationLevel: options?.isolationLevel,
        });
      } catch (error) {
        lastError = error instanceof Error ? error : new Error('Transaction failed');
        
        // Check if error is retryable
        if (this.isRetryableError(error) && attempt < maxRetries) {
          console.warn(`Transaction attempt ${attempt} failed, retrying...`, error);
          await this.delay(Math.pow(2, attempt) * 100); // Exponential backoff
          continue;
        }
        
        throw lastError;
      }
    }

    throw lastError!;
  }

  /**
   * Check if error is retryable
   */
  private isRetryableError(error: any): boolean {
    if (!error) return false;

    const retryableErrors = [
      'P2034', // Transaction conflict
      'P2024', // Timed out fetching a new connection
      'P1001', // Can't reach database server
      'P1008', // Operations timed out
    ];

    return retryableErrors.some(code => 
      error.code === code || 
      error.message?.includes(code) ||
      error.message?.includes('timeout') ||
      error.message?.includes('connection')
    );
  }

  /**
   * Delay utility for retry logic
   */
  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Get connection pool statistics
   */
  public async getConnectionStats(): Promise<{
    activeConnections: number;
    idleConnections: number;
    totalConnections: number;
  }> {
    try {
      // For SQLite, we can't get detailed connection stats like PostgreSQL
      // Return basic info
      return {
        activeConnections: 1,
        idleConnections: 0,
        totalConnections: 1,
      };
    } catch (error) {
      console.error('Failed to get connection stats:', error);
      return {
        activeConnections: 0,
        idleConnections: 0,
        totalConnections: 0,
      };
    }
  }

  /**
   * Execute raw query with error handling
   */
  public async executeRawQuery<T = any>(
    query: string,
    params?: any[]
  ): Promise<T> {
    try {
      if (params && params.length > 0) {
        return await this.client.$queryRawUnsafe<T>(query, ...params);
      } else {
        return await this.client.$queryRaw<T>(Prisma.sql([query] as any));
      }
    } catch (error) {
      console.error('Raw query execution failed:', { query, params, error });
      throw error;
    }
  }

  /**
   * Bulk operations with batching
   */
  public async bulkCreate<T>(
    model: string,
    data: T[],
    batchSize = 1000
  ): Promise<void> {
    const batches = this.chunkArray(data, batchSize);

    for (const batch of batches) {
      await this.executeTransaction(async (tx) => {
        // Use dynamic model access
        const modelAccess = (tx as any)[model];
        if (!modelAccess) {
          throw new Error(`Model ${model} not found`);
        }

        await modelAccess.createMany({
          data: batch,
          skipDuplicates: true,
        });
      });
    }
  }

  /**
   * Chunk array into smaller arrays
   */
  private chunkArray<T>(array: T[], size: number): T[][] {
    const chunks: T[][] = [];
    for (let i = 0; i < array.length; i += size) {
      chunks.push(array.slice(i, i + size));
    }
    return chunks;
  }

  /**
   * Cleanup and reset (useful for testing)
   */
  public async reset(): Promise<void> {
    if (this.isConnected) {
      await this.disconnect();
    }
    
    this.client = this.createClient();
    this.isConnected = false;
    this.connectionPromise = undefined;
  }

  /**
   * Graceful shutdown
   */
  public async shutdown(): Promise<void> {
    console.log('Shutting down database connection...');
    
    try {
      await this.disconnect();
      console.log('Database shutdown completed');
    } catch (error) {
      console.error('Error during database shutdown:', error);
      throw error;
    }
  }
}

// Export singleton instance
export const prismaManager = PrismaManager.getInstance();

// Export client for backward compatibility
export const prisma = prismaManager.getClient();

// Export transaction helper
export const executeTransaction = prismaManager.executeTransaction.bind(prismaManager);