import { config } from '../web/config';

/**
 * Database Configuration
 * Environment-specific database settings
 */

export interface DatabaseConfig {
  url: string;
  maxConnections: number;
  connectionTimeout: number;
  queryTimeout: number;
  retryAttempts: number;
  retryDelay: number;
  enableLogging: boolean;
  logQueries: boolean;
  enableMetrics: boolean;
}

/**
 * Get database configuration for current environment
 */
export function getDatabaseConfig(): DatabaseConfig {
  const baseConfig: DatabaseConfig = {
    url: config.database.url,
    maxConnections: config.database.maxConnections,
    connectionTimeout: config.database.connectionTimeout,
    queryTimeout: config.database.queryTimeout,
    retryAttempts: 3,
    retryDelay: 1000,
    enableLogging: true,
    logQueries: false,
    enableMetrics: true,
  };

  // Environment-specific overrides
  switch (config.env) {
    case 'development':
      return {
        ...baseConfig,
        maxConnections: 5,
        logQueries: true,
        enableLogging: true,
      };

    case 'test':
      return {
        ...baseConfig,
        maxConnections: 2,
        connectionTimeout: 5000,
        queryTimeout: 3000,
        retryAttempts: 1,
        enableLogging: false,
        logQueries: false,
        enableMetrics: false,
      };

    case 'production':
      return {
        ...baseConfig,
        maxConnections: 20,
        connectionTimeout: 10000,
        queryTimeout: 5000,
        retryAttempts: 5,
        retryDelay: 2000,
        enableLogging: true,
        logQueries: false,
        enableMetrics: true,
      };

    default:
      return baseConfig;
  }
}

/**
 * Validate database configuration
 */
export function validateDatabaseConfig(config: DatabaseConfig): void {
  if (!config.url) {
    throw new Error('Database URL is required');
  }

  if (!config.url.startsWith('postgresql://')) {
    throw new Error('Database URL must be a PostgreSQL connection string');
  }

  if (config.maxConnections <= 0) {
    throw new Error('Max connections must be greater than 0');
  }

  if (config.connectionTimeout <= 0) {
    throw new Error('Connection timeout must be greater than 0');
  }

  if (config.queryTimeout <= 0) {
    throw new Error('Query timeout must be greater than 0');
  }

  if (config.retryAttempts < 0) {
    throw new Error('Retry attempts must be non-negative');
  }

  if (config.retryDelay < 0) {
    throw new Error('Retry delay must be non-negative');
  }
}

/**
 * Get connection pool configuration
 */
export function getConnectionPoolConfig() {
  const dbConfig = getDatabaseConfig();
  
  return {
    max: dbConfig.maxConnections,
    min: Math.max(1, Math.floor(dbConfig.maxConnections / 4)),
    acquire: dbConfig.connectionTimeout,
    idle: 10000, // 10 seconds
    evict: 1000,  // 1 second
    handleDisconnects: true,
  };
}

/**
 * Get retry configuration
 */
export function getRetryConfig() {
  const dbConfig = getDatabaseConfig();
  
  return {
    retries: dbConfig.retryAttempts,
    factor: 2,
    minTimeout: dbConfig.retryDelay,
    maxTimeout: dbConfig.retryDelay * 10,
    randomize: true,
  };
}

/**
 * Get logging configuration
 */
export function getLoggingConfig() {
  const dbConfig = getDatabaseConfig();
  
  if (!dbConfig.enableLogging) {
    return [];
  }

  const logLevels = ['error', 'warn'];
  
  if (config.env === 'development' && dbConfig.logQueries) {
    logLevels.push('query', 'info');
  }

  return logLevels;
}

/**
 * Database health check configuration
 */
export const HEALTH_CHECK_CONFIG = {
  interval: 30000, // 30 seconds
  timeout: 5000,   // 5 seconds
  retries: 3,
  query: 'SELECT 1',
} as const;

/**
 * Database metrics configuration
 */
export const METRICS_CONFIG = {
  enabled: getDatabaseConfig().enableMetrics,
  collectInterval: 60000, // 1 minute
  historySize: 100,
} as const;