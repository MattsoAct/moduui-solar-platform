/**
 * Application Configuration
 * Centralized configuration management for different environments
 */

export interface DatabaseConfig {
  url: string;
  maxConnections: number;
  connectionTimeout: number;
  queryTimeout: number;
}

export interface PaymentConfig {
  toss: {
    clientKey: string;
    secretKey: string;
    apiUrl: string;
  };
}

export interface NotificationConfig {
  email: {
    provider: string;
    apiKey: string;
    fromAddress: string;
  };
  sms: {
    provider: string;
    apiKey: string;
    fromNumber: string;
  };
}

export interface SecurityConfig {
  jwtSecret: string;
  jwtExpiresIn: string;
  bcryptRounds: number;
  rateLimitWindow: number;
  rateLimitMax: number;
}

export interface AppConfig {
  env: string;
  port: number;
  database: DatabaseConfig;
  payment: PaymentConfig;
  notification: NotificationConfig;
  security: SecurityConfig;
}

/**
 * Load configuration based on environment
 */
function loadConfig(): AppConfig {
  const env = process.env.NODE_ENV || 'development';

  return {
    env,
    port: parseInt(process.env.PORT || '3000', 10),
    
    database: {
      url: process.env.DATABASE_URL || '',
      maxConnections: parseInt(process.env.DB_MAX_CONNECTIONS || '10', 10),
      connectionTimeout: parseInt(process.env.DB_CONNECTION_TIMEOUT || '10000', 10),
      queryTimeout: parseInt(process.env.DB_QUERY_TIMEOUT || '5000', 10),
    },

    payment: {
      toss: {
        clientKey: process.env.TOSS_CLIENT_KEY || '',
        secretKey: process.env.TOSS_SECRET_KEY || '',
        apiUrl: process.env.TOSS_API_URL || 'https://api.tosspayments.com',
      },
    },

    notification: {
      email: {
        provider: process.env.EMAIL_PROVIDER || 'smtp',
        apiKey: process.env.EMAIL_API_KEY || '',
        fromAddress: process.env.EMAIL_FROM_ADDRESS || 'noreply@example.com',
      },
      sms: {
        provider: process.env.SMS_PROVIDER || 'twilio',
        apiKey: process.env.SMS_API_KEY || '',
        fromNumber: process.env.SMS_FROM_NUMBER || '',
      },
    },

    security: {
      jwtSecret: process.env.JWT_SECRET || 'your-secret-key',
      jwtExpiresIn: process.env.JWT_EXPIRES_IN || '24h',
      bcryptRounds: parseInt(process.env.BCRYPT_ROUNDS || '12', 10),
      rateLimitWindow: parseInt(process.env.RATE_LIMIT_WINDOW || '900000', 10), // 15 minutes
      rateLimitMax: parseInt(process.env.RATE_LIMIT_MAX || '100', 10),
    },
  };
}

// Export singleton config instance
export const config = loadConfig();

/**
 * Validate required configuration
 */
export function validateConfig(): void {
  const requiredEnvVars = [
    'DATABASE_URL',
    'JWT_SECRET',
  ];

  const missing = requiredEnvVars.filter(envVar => !process.env[envVar]);

  if (missing.length > 0) {
    throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
  }

  // Validate database URL format
  if (!config.database.url.startsWith('postgresql://')) {
    throw new Error('DATABASE_URL must be a valid PostgreSQL connection string');
  }
}

/**
 * Get configuration for specific environment
 */
export function getConfigForEnv(environment: string): Partial<AppConfig> {
  switch (environment) {
    case 'development':
      return {
        database: {
          ...config.database,
          maxConnections: 5,
        },
      };
    
    case 'test':
      return {
        database: {
          ...config.database,
          maxConnections: 2,
        },
        security: {
          ...config.security,
          bcryptRounds: 4, // Faster for tests
        },
      };
    
    case 'production':
      return {
        database: {
          ...config.database,
          maxConnections: 20,
        },
      };
    
    default:
      return {};
  }
}

/**
 * Check if running in development mode
 */
export function isDevelopment(): boolean {
  return config.env === 'development';
}

/**
 * Check if running in production mode
 */
export function isProduction(): boolean {
  return config.env === 'production';
}

/**
 * Check if running in test mode
 */
export function isTest(): boolean {
  return config.env === 'test';
}