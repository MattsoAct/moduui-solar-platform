import { ServiceRegistry } from './ServiceRegistry';
import { config } from '../config';

// Domain
import { User } from '../../../domain/entities/User';
import { Investment } from '../../../domain/entities/Investment';
import { Project } from '../../../domain/entities/Project';

// Application Layer
import { CreateInvestmentUseCase } from '../../../application/use-cases/CreateInvestmentUseCase';
import { GetUserInvestmentsUseCase } from '../../../application/use-cases/GetUserInvestmentsUseCase';
import { GetInvestmentByIdUseCase } from '../../../application/use-cases/GetInvestmentByIdUseCase';
import { UpdateInvestmentStatusUseCase } from '../../../application/use-cases/UpdateInvestmentStatusUseCase';
import { GetDashboardSummaryUseCase } from '../../../application/use-cases/GetDashboardSummaryUseCase';
import { GetUserProfileUseCase } from '../../../application/use-cases/GetUserProfileUseCase';
import { ProcessDividendUseCase } from '../../../application/use-cases/ProcessDividendUseCase';

// Infrastructure Layer
import { PrismaUserRepository } from '../../../infrastructure/repositories/PrismaUserRepository';
import { PrismaInvestmentRepository } from '../../../infrastructure/repositories/PrismaInvestmentRepository';
import { PrismaProjectRepository } from '../../../infrastructure/repositories/PrismaProjectRepository';
import { TossPaymentGateway } from '../../../infrastructure/gateways/TossPaymentGateway';
import { EmailNotificationService } from '../../../infrastructure/gateways/EmailNotificationService';
import { SMSNotificationService } from '../../../infrastructure/gateways/SMSNotificationService';
import { InvestmentController } from '../../../infrastructure/controllers/InvestmentController';
import { UserController } from '../../../infrastructure/controllers/UserController';
import { ProjectController } from '../../../infrastructure/controllers/ProjectController';
import { DashboardController } from '../../../infrastructure/controllers/DashboardController';

// Frameworks Layer
import { prisma } from '../../database';
import { PrismaClient } from '@prisma/client';

/**
 * Enhanced Dependency Injection Container
 * Uses ServiceRegistry for advanced dependency management
 */
export class EnhancedContainer {
  private static instance: EnhancedContainer;
  private registry: ServiceRegistry;
  private initialized = false;

  private constructor() {
    this.registry = new ServiceRegistry();
  }

  /**
   * Get singleton instance
   */
  public static getInstance(): EnhancedContainer {
    if (!EnhancedContainer.instance) {
      EnhancedContainer.instance = new EnhancedContainer();
    }
    return EnhancedContainer.instance;
  }

  /**
   * Initialize container with service registrations
   */
  public initialize(): void {
    if (this.initialized) {
      return;
    }

    this.registerInfrastructureServices();
    this.registerApplicationServices();
    this.registerPresentationServices();

    this.initialized = true;
  }

  /**
   * Register infrastructure layer services
   */
  private registerInfrastructureServices(): void {
    // Database
    this.registry.register(
      'PrismaClient',
      () => prisma,
      'singleton'
    );

    // Repositories
    this.registry.register(
      'UserRepository',
      () => new PrismaUserRepository(this.registry.resolve<PrismaClient>('PrismaClient')),
      'singleton',
      ['PrismaClient']
    );

    this.registry.register(
      'InvestmentRepository',
      () => new PrismaInvestmentRepository(this.registry.resolve<PrismaClient>('PrismaClient')),
      'singleton',
      ['PrismaClient']
    );

    this.registry.register(
      'ProjectRepository',
      () => new PrismaProjectRepository(this.registry.resolve<PrismaClient>('PrismaClient')),
      'singleton',
      ['PrismaClient']
    );

    // Gateways
    this.registry.register(
      'PaymentGateway',
      () => new TossPaymentGateway(),
      'singleton'
    );

    this.registry.register(
      'EmailNotificationService',
      () => new EmailNotificationService({
        apiKey: process.env.EMAIL_API_KEY || 'mock-key',
        fromEmail: process.env.EMAIL_FROM || 'noreply@mohaet.co.kr',
        fromName: process.env.EMAIL_FROM_NAME || '모두의 태양광',
        replyTo: process.env.EMAIL_REPLY_TO,
        provider: (process.env.EMAIL_PROVIDER as 'mock' | 'sendgrid' | 'ses') || 'mock'
      }),
      'singleton'
    );

    this.registry.register(
      'SMSNotificationService',
      () => new SMSNotificationService(),
      'singleton'
    );
  }

  /**
   * Register application layer services
   */
  private registerApplicationServices(): void {
    // Use Cases
    this.registry.register(
      'CreateInvestmentUseCase',
      () => new CreateInvestmentUseCase(
        this.registry.resolve('UserRepository'),
        this.registry.resolve('ProjectRepository'),
        this.registry.resolve('InvestmentRepository'),
        this.registry.resolve('PaymentGateway'),
        this.registry.resolve('EmailNotificationService')
      ),
      'singleton',
      ['UserRepository', 'ProjectRepository', 'InvestmentRepository', 'PaymentGateway', 'EmailNotificationService']
    );

    this.registry.register(
      'GetUserInvestmentsUseCase',
      () => new GetUserInvestmentsUseCase(
        this.registry.resolve('InvestmentRepository'),
        this.registry.resolve('ProjectRepository')
      ),
      'singleton',
      ['InvestmentRepository', 'ProjectRepository']
    );

    this.registry.register(
      'GetInvestmentByIdUseCase',
      () => new GetInvestmentByIdUseCase(
        this.registry.resolve('InvestmentRepository')
      ),
      'singleton',
      ['InvestmentRepository']
    );

    this.registry.register(
      'UpdateInvestmentStatusUseCase',
      () => new UpdateInvestmentStatusUseCase(
        this.registry.resolve('InvestmentRepository'),
        this.registry.resolve('EmailNotificationService')
      ),
      'singleton',
      ['InvestmentRepository', 'EmailNotificationService']
    );

    this.registry.register(
      'GetDashboardSummaryUseCase',
      () => new GetDashboardSummaryUseCase(
        this.registry.resolve('UserRepository'),
        this.registry.resolve('InvestmentRepository')
      ),
      'singleton',
      ['UserRepository', 'InvestmentRepository']
    );

    this.registry.register(
      'GetUserProfileUseCase',
      () => new GetUserProfileUseCase(
        this.registry.resolve('UserRepository')
      ),
      'singleton',
      ['UserRepository']
    );

    this.registry.register(
      'ProcessDividendUseCase',
      () => new ProcessDividendUseCase(
        this.registry.resolve('InvestmentRepository'),
        this.registry.resolve('UserRepository'),
        this.registry.resolve('ProjectRepository'),
        this.registry.resolve('PaymentGateway'),
        this.registry.resolve('EmailNotificationService')
      ),
      'singleton',
      ['InvestmentRepository', 'UserRepository', 'ProjectRepository', 'PaymentGateway', 'EmailNotificationService']
    );
  }

  /**
   * Register presentation layer services
   */
  private registerPresentationServices(): void {
    // Controllers (scoped to request lifecycle)
    this.registry.register(
      'InvestmentController',
      () => new InvestmentController(
        this.registry.resolve('CreateInvestmentUseCase'),
        this.registry.resolve('GetUserInvestmentsUseCase'),
        this.registry.resolve('GetInvestmentByIdUseCase'),
        this.registry.resolve('UpdateInvestmentStatusUseCase')
      ),
      'scoped',
      ['CreateInvestmentUseCase', 'GetUserInvestmentsUseCase', 'GetInvestmentByIdUseCase', 'UpdateInvestmentStatusUseCase']
    );

    this.registry.register(
      'UserController',
      () => new UserController(),
      'scoped'
    );

    this.registry.register(
      'ProjectController',
      () => new ProjectController(),
      'scoped'
    );

    this.registry.register(
      'DashboardController',
      () => new DashboardController(
        this.registry.resolve('GetDashboardSummaryUseCase'),
        this.registry.resolve('GetUserProfileUseCase')
      ),
      'scoped',
      ['GetDashboardSummaryUseCase', 'GetUserProfileUseCase']
    );
  }

  /**
   * Resolve service by name
   */
  public resolve<T>(serviceName: string): T {
    if (!this.initialized) {
      this.initialize();
    }
    return this.registry.resolve<T>(serviceName);
  }

  /**
   * Start request scope
   */
  public startRequestScope(requestId: string): void {
    this.registry.startScope(requestId);
  }

  /**
   * End request scope
   */
  public endRequestScope(requestId: string): void {
    this.registry.endScope(requestId);
  }

  /**
   * Get container statistics
   */
  public getStatistics() {
    return this.registry.getStatistics();
  }

  /**
   * Get service metadata
   */
  public getServiceMetadata(serviceName: string) {
    return this.registry.getMetadata(serviceName);
  }

  /**
   * Get all registered services
   */
  public getRegisteredServices(): string[] {
    return this.registry.getRegisteredServices();
  }

  /**
   * Health check for all services
   */
  public async healthCheck(): Promise<{
    healthy: boolean;
    services: Record<string, { status: 'healthy' | 'unhealthy'; error?: string }>;
  }> {
    const services: Record<string, { status: 'healthy' | 'unhealthy'; error?: string }> = {};
    let allHealthy = true;

    // Check database connection
    try {
      const { databaseHealthMonitor } = await import('../../database');
      const health = databaseHealthMonitor.getCurrentHealth();
      
      services.database = { 
        status: health.connected ? 'healthy' : 'unhealthy',
        error: health.error
      };
      
      if (!health.connected) {
        allHealthy = false;
      }
    } catch (error) {
      services.database = { 
        status: 'unhealthy', 
        error: error instanceof Error ? error.message : 'Unknown error' 
      };
      allHealthy = false;
    }

    // Check other critical services
    const criticalServices = [
      'UserRepository',
      'InvestmentRepository',
      'ProjectRepository',
      'PaymentGateway',
      'EmailNotificationService'
    ];

    for (const serviceName of criticalServices) {
      try {
        const service = this.resolve(serviceName);
        
        // If service has health check method, call it
        if (service && typeof (service as any).healthCheck === 'function') {
          await (service as any).healthCheck();
        }
        
        services[serviceName] = { status: 'healthy' };
      } catch (error) {
        services[serviceName] = { 
          status: 'unhealthy', 
          error: error instanceof Error ? error.message : 'Unknown error' 
        };
        allHealthy = false;
      }
    }

    return {
      healthy: allHealthy,
      services
    };
  }

  /**
   * Graceful shutdown
   */
  public async shutdown(): Promise<void> {
    try {
      // Shutdown database
      const { prismaManager } = await import('../../database');
      await prismaManager.shutdown();
    } catch (error) {
      console.error('Error during database shutdown:', error);
    }

    // Dispose all services
    await this.registry.dispose();
    
    this.initialized = false;
  }

  /**
   * Reset container (useful for testing)
   */
  public reset(): void {
    this.registry.clear();
    this.initialized = false;
  }
}

// Export singleton instance and convenience functions
export const container = EnhancedContainer.getInstance();

// Controller factory functions with request scoping
export function createInvestmentController(requestId: string): InvestmentController {
  container.startRequestScope(requestId);
  return container.resolve<InvestmentController>('InvestmentController');
}

export function createUserController(requestId: string): UserController {
  container.startRequestScope(requestId);
  return container.resolve<UserController>('UserController');
}

export function createProjectController(requestId: string): ProjectController {
  container.startRequestScope(requestId);
  return container.resolve<ProjectController>('ProjectController');
}

export function createDashboardController(requestId: string): DashboardController {
  container.startRequestScope(requestId);
  return container.resolve<DashboardController>('DashboardController');
}

// Cleanup function for request scope
export function cleanupRequestScope(requestId: string): void {
  container.endRequestScope(requestId);
}

// Direct service access functions
export function getUserRepository(): PrismaUserRepository {
  return container.resolve<PrismaUserRepository>('UserRepository');
}

export function getInvestmentRepository(): PrismaInvestmentRepository {
  return container.resolve<PrismaInvestmentRepository>('InvestmentRepository');
}

export function getProjectRepository(): PrismaProjectRepository {
  return container.resolve<PrismaProjectRepository>('ProjectRepository');
}

export function getCreateInvestmentUseCase(): CreateInvestmentUseCase {
  return container.resolve<CreateInvestmentUseCase>('CreateInvestmentUseCase');
}

export function getGetUserInvestmentsUseCase(): GetUserInvestmentsUseCase {
  return container.resolve<GetUserInvestmentsUseCase>('GetUserInvestmentsUseCase');
}

export function getProcessDividendUseCase(): ProcessDividendUseCase {
  return container.resolve<ProcessDividendUseCase>('ProcessDividendUseCase');
}