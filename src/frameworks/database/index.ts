/**
 * Database Framework
 * Centralized database management with connection pooling, health monitoring, and transaction support
 */

// Core components
export { PrismaManager, prismaManager, prisma, executeTransaction } from './PrismaManager';
export { DatabaseHealthMonitor, databaseHealthMonitor } from './HealthMonitor';
export { 
  DatabaseInitializer,
  initializeDatabase,
  getDatabaseStatus,
  resetDatabase 
} from './initialize';

// Configuration
export {
  getDatabaseConfig,
  validateDatabaseConfig,
  getConnectionPoolConfig,
  getRetryConfig,
  getLoggingConfig,
  HEALTH_CHECK_CONFIG,
  METRICS_CONFIG
} from './config';

// Types
export type { DatabaseConfig } from './config';

// Utilities
export { Prisma } from '@prisma/client';

/**
 * Quick start guide:
 * 
 * 1. Import the database framework:
 *    import { prisma, executeTransaction } from '@/frameworks/database';
 * 
 * 2. Use Prisma client as usual:
 *    const users = await prisma.user.findMany();
 * 
 * 3. Use transactions with retry logic:
 *    const result = await executeTransaction(async (tx) => {
 *      const user = await tx.user.create({ data: userData });
 *      const profile = await tx.profile.create({ data: { userId: user.id, ...profileData } });
 *      return { user, profile };
 *    });
 * 
 * 4. Check database health:
 *    import { databaseHealthMonitor } from '@/frameworks/database';
 *    const isHealthy = databaseHealthMonitor.isHealthy();
 * 
 * 5. Get database status:
 *    import { getDatabaseStatus } from '@/frameworks/database';
 *    const status = await getDatabaseStatus();
 */