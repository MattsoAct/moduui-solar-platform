import { PrismaClient } from '@prisma/client';

// Application Layer
import { CreateInvestmentUseCase } from '../../../application/use-cases/CreateInvestmentUseCase';
import { GetUserInvestmentsUseCase } from '../../../application/use-cases/GetUserInvestmentsUseCase';
import { ProcessDividendUseCase } from '../../../application/use-cases/ProcessDividendUseCase';
import { LoginUseCase } from '../../../application/use-cases/LoginUseCase';
import { RegisterUseCase } from '../../../application/use-cases/RegisterUseCase';
import { GetCurrentUserUseCase } from '../../../application/use-cases/GetCurrentUserUseCase';
import { LogoutUseCase } from '../../../application/use-cases/LogoutUseCase';

// Infrastructure Layer
import { PrismaUserRepository } from '../../../infrastructure/repositories/PrismaUserRepository';
import { PrismaInvestmentRepository } from '../../../infrastructure/repositories/PrismaInvestmentRepository';
import { PrismaProjectRepository } from '../../../infrastructure/repositories/PrismaProjectRepository';
import { PrismaAuthUserRepository } from '../../../infrastructure/repositories/PrismaAuthUserRepository';
import { PrismaSessionRepository } from '../../../infrastructure/repositories/PrismaSessionRepository';
import { PrismaMemberRepository } from '../../../infrastructure/repositories/PrismaMemberRepository';
import { TossPaymentGateway } from '../../../infrastructure/gateways/TossPaymentGateway';
import { EmailNotificationService } from '../../../infrastructure/gateways/EmailNotificationService';
import { SMSNotificationService } from '../../../infrastructure/gateways/SMSNotificationService';
import { BcryptPasswordService } from '../../../infrastructure/services/BcryptPasswordService';
import { JwtTokenService } from '../../../infrastructure/services/JwtTokenService';
import { AuthNotificationService } from '../../../infrastructure/services/AuthNotificationService';
import { AuthAuditService } from '../../../infrastructure/services/AuthAuditService';
import { InvestmentController } from '../../../infrastructure/controllers/InvestmentController';
import { UserController } from '../../../infrastructure/controllers/UserController';
import { ProjectController } from '../../../infrastructure/controllers/ProjectController';
import { AuthController } from '../../../infrastructure/controllers/AuthController';

// Frameworks Layer
import { prisma } from '../../../lib/prisma';

/**
 * Dependency Injection Container
 * Manages object creation and dependency injection for the application
 */
export class DIContainer {
  private static instance: DIContainer;
  private readonly prismaClient: PrismaClient;

  // Repository instances
  private userRepository?: PrismaUserRepository;
  private investmentRepository?: PrismaInvestmentRepository;
  private projectRepository?: PrismaProjectRepository;
  private authUserRepository?: PrismaAuthUserRepository;
  private sessionRepository?: PrismaSessionRepository;
  private memberRepository?: PrismaMemberRepository;

  // Gateway instances
  private paymentGateway?: TossPaymentGateway;
  private emailNotificationService?: EmailNotificationService;
  private smsNotificationService?: SMSNotificationService;

  // Service instances
  private passwordService?: BcryptPasswordService;
  private tokenService?: JwtTokenService;
  private authNotificationService?: AuthNotificationService;
  private authAuditService?: AuthAuditService;

  // Use Case instances
  private createInvestmentUseCase?: CreateInvestmentUseCase;
  private getUserInvestmentsUseCase?: GetUserInvestmentsUseCase;
  private processDividendUseCase?: ProcessDividendUseCase;
  private loginUseCase?: LoginUseCase;
  private registerUseCase?: RegisterUseCase;
  private getCurrentUserUseCase?: GetCurrentUserUseCase;
  private logoutUseCase?: LogoutUseCase;

  // Controller instances
  private investmentController?: InvestmentController;
  private userController?: UserController;
  private projectController?: ProjectController;
  private authController?: AuthController;

  private constructor() {
    this.prismaClient = prisma;
  }

  /**
   * Get singleton instance of DIContainer
   */
  public static getInstance(): DIContainer {
    if (!DIContainer.instance) {
      DIContainer.instance = new DIContainer();
    }
    return DIContainer.instance;
  }

  /**
   * Get Prisma client instance
   */
  public getPrismaClient(): PrismaClient {
    return this.prismaClient;
  }

  // Repository Factories
  public getUserRepository(): PrismaUserRepository {
    if (!this.userRepository) {
      this.userRepository = new PrismaUserRepository(this.prismaClient);
    }
    return this.userRepository;
  }

  public getInvestmentRepository(): PrismaInvestmentRepository {
    if (!this.investmentRepository) {
      this.investmentRepository = new PrismaInvestmentRepository(this.prismaClient);
    }
    return this.investmentRepository;
  }

  public getProjectRepository(): PrismaProjectRepository {
    if (!this.projectRepository) {
      this.projectRepository = new PrismaProjectRepository(this.prismaClient);
    }
    return this.projectRepository;
  }

  public getAuthUserRepository(): PrismaAuthUserRepository {
    if (!this.authUserRepository) {
      this.authUserRepository = new PrismaAuthUserRepository(this.prismaClient);
    }
    return this.authUserRepository;
  }

  public getSessionRepository(): PrismaSessionRepository {
    if (!this.sessionRepository) {
      this.sessionRepository = new PrismaSessionRepository(this.prismaClient);
    }
    return this.sessionRepository;
  }

  public getMemberRepository(): PrismaMemberRepository {
    if (!this.memberRepository) {
      this.memberRepository = new PrismaMemberRepository(this.prismaClient);
    }
    return this.memberRepository;
  }

  // Gateway Factories
  public getPaymentGateway(): TossPaymentGateway {
    if (!this.paymentGateway) {
      this.paymentGateway = new TossPaymentGateway();
    }
    return this.paymentGateway;
  }

  public getEmailNotificationService(): EmailNotificationService {
    if (!this.emailNotificationService) {
      this.emailNotificationService = new EmailNotificationService();
    }
    return this.emailNotificationService;
  }

  public getSMSNotificationService(): SMSNotificationService {
    if (!this.smsNotificationService) {
      this.smsNotificationService = new SMSNotificationService();
    }
    return this.smsNotificationService;
  }

  // Service Factories
  public getPasswordService(): BcryptPasswordService {
    if (!this.passwordService) {
      this.passwordService = new BcryptPasswordService();
    }
    return this.passwordService;
  }

  public getTokenService(): JwtTokenService {
    if (!this.tokenService) {
      this.tokenService = new JwtTokenService();
    }
    return this.tokenService;
  }

  public getAuthNotificationService(): AuthNotificationService {
    if (!this.authNotificationService) {
      this.authNotificationService = new AuthNotificationService();
    }
    return this.authNotificationService;
  }

  public getAuthAuditService(): AuthAuditService {
    if (!this.authAuditService) {
      this.authAuditService = new AuthAuditService();
    }
    return this.authAuditService;
  }

  // Use Case Factories
  public getCreateInvestmentUseCase(): CreateInvestmentUseCase {
    if (!this.createInvestmentUseCase) {
      this.createInvestmentUseCase = new CreateInvestmentUseCase(
        this.getUserRepository(),
        this.getProjectRepository(),
        this.getInvestmentRepository(),
        this.getPaymentGateway(),
        this.getEmailNotificationService()
      );
    }
    return this.createInvestmentUseCase;
  }

  public getGetUserInvestmentsUseCase(): GetUserInvestmentsUseCase {
    if (!this.getUserInvestmentsUseCase) {
      this.getUserInvestmentsUseCase = new GetUserInvestmentsUseCase(
        this.getInvestmentRepository(),
        this.getProjectRepository()
      );
    }
    return this.getUserInvestmentsUseCase;
  }

  public getProcessDividendUseCase(): ProcessDividendUseCase {
    if (!this.processDividendUseCase) {
      this.processDividendUseCase = new ProcessDividendUseCase(
        this.getInvestmentRepository(),
        this.getUserRepository(),
        this.getProjectRepository(),
        this.getPaymentGateway(),
        this.getEmailNotificationService()
      );
    }
    return this.processDividendUseCase;
  }

  public getLoginUseCase(): LoginUseCase {
    if (!this.loginUseCase) {
      this.loginUseCase = new LoginUseCase(
        this.getAuthUserRepository(),
        this.getSessionRepository(),
        this.getMemberRepository(),
        this.getPasswordService(),
        this.getTokenService(),
        this.getAuthAuditService()
      );
    }
    return this.loginUseCase;
  }

  public getRegisterUseCase(): RegisterUseCase {
    if (!this.registerUseCase) {
      this.registerUseCase = new RegisterUseCase(
        this.getAuthUserRepository(),
        this.getMemberRepository(),
        this.getPasswordService(),
        this.getAuthNotificationService(),
        this.getAuthAuditService()
      );
    }
    return this.registerUseCase;
  }

  public getGetCurrentUserUseCase(): GetCurrentUserUseCase {
    if (!this.getCurrentUserUseCase) {
      this.getCurrentUserUseCase = new GetCurrentUserUseCase(
        this.getAuthUserRepository(),
        this.getMemberRepository()
      );
    }
    return this.getCurrentUserUseCase;
  }

  public getLogoutUseCase(): LogoutUseCase {
    if (!this.logoutUseCase) {
      this.logoutUseCase = new LogoutUseCase(
        this.getSessionRepository(),
        this.getAuthAuditService()
      );
    }
    return this.logoutUseCase;
  }

  // Controller Factories
  public getInvestmentController(): InvestmentController {
    if (!this.investmentController) {
      this.investmentController = new InvestmentController(
        this.getCreateInvestmentUseCase(),
        this.getGetUserInvestmentsUseCase()
      );
    }
    return this.investmentController;
  }

  public getUserController(): UserController {
    if (!this.userController) {
      this.userController = new UserController();
    }
    return this.userController;
  }

  public getProjectController(): ProjectController {
    if (!this.projectController) {
      this.projectController = new ProjectController();
    }
    return this.projectController;
  }

  public getAuthController(): AuthController {
    if (!this.authController) {
      this.authController = new AuthController(
        this.getLoginUseCase(),
        this.getRegisterUseCase(),
        this.getGetCurrentUserUseCase(),
        this.getLogoutUseCase()
      );
    }
    return this.authController;
  }

  /**
   * Clean up resources
   */
  public async cleanup(): Promise<void> {
    await this.prismaClient.$disconnect();
  }

  /**
   * Reset container (useful for testing)
   */
  public reset(): void {
    // Reset all cached instances
    this.userRepository = undefined;
    this.investmentRepository = undefined;
    this.projectRepository = undefined;
    this.authUserRepository = undefined;
    this.sessionRepository = undefined;
    this.memberRepository = undefined;
    this.paymentGateway = undefined;
    this.emailNotificationService = undefined;
    this.smsNotificationService = undefined;
    this.passwordService = undefined;
    this.tokenService = undefined;
    this.authNotificationService = undefined;
    this.authAuditService = undefined;
    this.createInvestmentUseCase = undefined;
    this.getUserInvestmentsUseCase = undefined;
    this.processDividendUseCase = undefined;
    this.loginUseCase = undefined;
    this.registerUseCase = undefined;
    this.getCurrentUserUseCase = undefined;
    this.logoutUseCase = undefined;
    this.investmentController = undefined;
    this.userController = undefined;
    this.projectController = undefined;
    this.authController = undefined;
  }
}

// Export convenience functions for easy access
export const container = DIContainer.getInstance();

// Controller factory functions
export function createInvestmentController(): InvestmentController {
  return container.getInvestmentController();
}

export function createUserController(): UserController {
  return container.getUserController();
}

export function createProjectController(): ProjectController {
  return container.getProjectController();
}

export function createAuthController(): AuthController {
  return container.getAuthController();
}

// Use case factory functions
export function createCreateInvestmentUseCase(): CreateInvestmentUseCase {
  return container.getCreateInvestmentUseCase();
}

export function createGetUserInvestmentsUseCase(): GetUserInvestmentsUseCase {
  return container.getGetUserInvestmentsUseCase();
}

export function createProcessDividendUseCase(): ProcessDividendUseCase {
  return container.getProcessDividendUseCase();
}

// Repository factory functions
export function createUserRepository(): PrismaUserRepository {
  return container.getUserRepository();
}

export function createInvestmentRepository(): PrismaInvestmentRepository {
  return container.getInvestmentRepository();
}

export function createProjectRepository(): PrismaProjectRepository {
  return container.getProjectRepository();
}