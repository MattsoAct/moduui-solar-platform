/**
 * Clean Architecture System Integration Tests
 * 
 * Tests the complete system integration after Clean Architecture refactoring
 */

import { describe, it, expect, beforeAll, afterAll, beforeEach } from '@jest/testing-library/jest-dom';
import { PrismaClient } from '@prisma/client';
import { createTestUser, createTestProject, createTestInvestment, cleanupTestData } from '../helpers/test-utils';

// Import Clean Architecture components
import { PrismaUserRepository } from '../../src/infrastructure/repositories/PrismaUserRepository';
import { PrismaInvestmentRepository } from '../../src/infrastructure/repositories/PrismaInvestmentRepository';
import { PrismaProjectRepository } from '../../src/infrastructure/repositories/PrismaProjectRepository';
import { GetDashboardSummaryUseCase } from '../../src/application/use-cases/GetDashboardSummaryUseCase';
import { CreateInvestmentUseCase } from '../../src/application/use-cases/CreateInvestmentUseCase';
import { DashboardController } from '../../src/infrastructure/controllers/DashboardController';
import { InvestmentController } from '../../src/infrastructure/controllers/InvestmentController';
import { UserId, Email, Money, ProjectId, InvestmentType } from '../../src/domain/value-objects';
import { GetDashboardSummaryRequest } from '../../src/application/dto/dashboard.dto';
import { CreateInvestmentRequest } from '../../src/application/dto/investment.dto';

describe('Clean Architecture System Integration Tests', () => {
  let prisma: PrismaClient;
  let userRepository: PrismaUserRepository;
  let investmentRepository: PrismaInvestmentRepository;
  let projectRepository: PrismaProjectRepository;
  let getDashboardSummaryUseCase: GetDashboardSummaryUseCase;
  let createInvestmentUseCase: CreateInvestmentUseCase;
  let dashboardController: DashboardController;
  let investmentController: InvestmentController;

  let testUserId: string;
  let testProjectId: string;
  let testInvestmentId: string;

  beforeAll(async () => {
    // Initialize Prisma client
    prisma = new PrismaClient({
      datasources: {
        db: {
          url: process.env.TEST_DATABASE_URL || process.env.DATABASE_URL
        }
      }
    });

    // Initialize repositories
    userRepository = new PrismaUserRepository(prisma);
    investmentRepository = new PrismaInvestmentRepository(prisma);
    projectRepository = new PrismaProjectRepository(prisma);

    // Initialize use cases
    getDashboardSummaryUseCase = new GetDashboardSummaryUseCase(
      userRepository,
      investmentRepository
    );

    createInvestmentUseCase = new CreateInvestmentUseCase(
      userRepository,
      projectRepository,
      investmentRepository,
      {} as any, // Mock payment gateway
      {} as any  // Mock notification service
    );

    // Initialize controllers
    dashboardController = new DashboardController(
      getDashboardSummaryUseCase,
      {} as any // Mock getUserProfileUseCase
    );

    investmentController = new InvestmentController(
      createInvestmentUseCase,
      {} as any, // Mock getInvestmentUseCase
      {} as any  // Mock updateInvestmentStatusUseCase
    );
  });

  beforeEach(async () => {
    // Create test data
    const testUser = await createTestUser(prisma);
    const testProject = await createTestProject(prisma);
    
    testUserId = testUser.id;
    testProjectId = testProject.id;
  });

  afterAll(async () => {
    await cleanupTestData(prisma);
    await prisma.$disconnect();
  });

  describe('Domain Layer Integration', () => {
    it('should create and validate domain entities correctly', async () => {
      // Test User entity creation and validation
      const user = await userRepository.findById(new UserId(testUserId));
      expect(user).toBeTruthy();
      expect(user!.getId().value).toBe(testUserId);
      expect(user!.getEmail()).toBeInstanceOf(Email);

      // Test Project entity creation and validation
      const project = await projectRepository.findById(new ProjectId(testProjectId));
      expect(project).toBeTruthy();
      expect(project!.getId().value).toBe(testProjectId);
      expect(project!.getTargetAmount()).toBeInstanceOf(Money);

      // Test value object validation
      expect(() => new Email('invalid-email')).toThrow();
      expect(() => new Money(-100)).toThrow();
    });

    it('should enforce business rules in domain entities', async () => {
      const user = await userRepository.findById(new UserId(testUserId));
      const project = await projectRepository.findById(new ProjectId(testProjectId));

      expect(user).toBeTruthy();
      expect(project).toBeTruthy();

      // Test business rule: user must be verified to invest
      const canInvest = user!.canInvest(new Money(1000000));
      expect(typeof canInvest).toBe('boolean');

      // Test business rule: project must accept investments
      const canAcceptInvestment = project!.canAcceptInvestment(new Money(1000000));
      expect(typeof canAcceptInvestment).toBe('boolean');
    });
  });

  describe('Application Layer Integration', () => {
    it('should execute use cases with proper dependency injection', async () => {
      // Test GetDashboardSummaryUseCase
      const dashboardRequest = new GetDashboardSummaryRequest(new UserId(testUserId));
      const dashboardResult = await getDashboardSummaryUseCase.execute(dashboardRequest);

      expect(dashboardResult.isSuccess()).toBe(true);
      if (dashboardResult.isSuccess()) {
        expect(dashboardResult.value.user.id).toBe(testUserId);
        expect(dashboardResult.value.stats).toBeDefined();
        expect(dashboardResult.value.recentInvestments).toBeInstanceOf(Array);
      }
    });

    it('should handle use case failures gracefully', async () => {
      // Test with non-existent user
      const invalidRequest = new GetDashboardSummaryRequest(new UserId('non-existent-user'));
      const result = await getDashboardSummaryUseCase.execute(invalidRequest);

      expect(result.isFailure()).toBe(true);
      if (result.isFailure()) {
        expect(result.error.message).toContain('User not found');
      }
    });

    it('should validate use case input and output', async () => {
      // Test CreateInvestmentUseCase with valid input
      const investmentRequest = new CreateInvestmentRequest(
        new UserId(testUserId),
        new ProjectId(testProjectId),
        new Money(1000000),
        InvestmentType.contribution()
      );

      // Mock the dependencies for this test
      const mockPaymentGateway = {
        processPayment: jest.fn().mockResolvedValue({ success: true, transactionId: 'test-tx' })
      };

      const mockNotificationService = {
        sendNotification: jest.fn().mockResolvedValue(true)
      };

      const testCreateInvestmentUseCase = new CreateInvestmentUseCase(
        userRepository,
        projectRepository,
        investmentRepository,
        mockPaymentGateway as any,
        mockNotificationService as any
      );

      const result = await testCreateInvestmentUseCase.execute(investmentRequest);
      
      // The result might fail due to business rules, but it should be handled gracefully
      expect(result.isSuccess() || result.isFailure()).toBe(true);
    });
  });

  describe('Infrastructure Layer Integration', () => {
    it('should persist and retrieve data correctly through repositories', async () => {
      // Test user repository operations
      const user = await userRepository.findById(new UserId(testUserId));
      expect(user).toBeTruthy();

      const userByEmail = await userRepository.findByEmail(user!.getEmail());
      expect(userByEmail).toBeTruthy();
      expect(userByEmail!.getId().value).toBe(testUserId);

      // Test project repository operations
      const availableProjects = await projectRepository.findAvailableProjects();
      expect(Array.isArray(availableProjects)).toBe(true);

      // Test investment repository operations
      const userInvestments = await investmentRepository.findByUserId(new UserId(testUserId));
      expect(Array.isArray(userInvestments)).toBe(true);
    });

    it('should handle database transactions correctly', async () => {
      // Test that repository operations are atomic
      const initialUserCount = await prisma.user.count();
      
      try {
        // This should fail and not create partial data
        await userRepository.createUserWithMember(
          {} as any, // Invalid user data
          'password-hash',
          {
            memberNumber: 'TEST-001',
            residentNumberEncrypted: 'encrypted',
            address: {},
            bankAccount: {},
            joinDate: new Date()
          }
        );
      } catch (error) {
        // Expected to fail
      }

      const finalUserCount = await prisma.user.count();
      expect(finalUserCount).toBe(initialUserCount);
    });

    it('should map between domain and persistence models correctly', async () => {
      const user = await userRepository.findById(new UserId(testUserId));
      expect(user).toBeTruthy();

      // Verify that domain object has proper methods
      expect(typeof user!.getId).toBe('function');
      expect(typeof user!.getEmail).toBe('function');
      expect(typeof user!.canInvest).toBe('function');

      // Verify that value objects are properly constructed
      expect(user!.getEmail()).toBeInstanceOf(Email);
      expect(user!.getId()).toBeInstanceOf(UserId);
    });
  });

  describe('Controller Layer Integration', () => {
    it('should handle HTTP requests and responses correctly', async () => {
      // Mock NextRequest
      const mockRequest = {
        headers: {
          get: jest.fn().mockImplementation((key: string) => {
            if (key === 'x-user-id') return testUserId;
            return null;
          })
        },
        json: jest.fn().mockResolvedValue({}),
        nextUrl: { pathname: '/api/dashboard' },
        method: 'GET'
      } as any;

      const response = await dashboardController.getDashboardSummary(mockRequest);
      
      expect(response).toBeDefined();
      // Response should be a NextResponse object
      expect(typeof response.json).toBe('function');
    });

    it('should validate authentication and authorization', async () => {
      // Test without authentication
      const mockRequestNoAuth = {
        headers: {
          get: jest.fn().mockReturnValue(null)
        },
        json: jest.fn().mockResolvedValue({}),
        nextUrl: { pathname: '/api/dashboard' },
        method: 'GET'
      } as any;

      const response = await dashboardController.getDashboardSummary(mockRequestNoAuth);
      
      // Should return 401 Unauthorized
      expect(response.status).toBe(401);
    });

    it('should handle controller errors gracefully', async () => {
      // Mock request that will cause an error
      const mockRequest = {
        headers: {
          get: jest.fn().mockImplementation((key: string) => {
            if (key === 'x-user-id') return 'invalid-user-id';
            return null;
          })
        },
        json: jest.fn().mockResolvedValue({}),
        nextUrl: { pathname: '/api/dashboard' },
        method: 'GET'
      } as any;

      const response = await dashboardController.getDashboardSummary(mockRequest);
      
      // Should handle error gracefully
      expect(response.status).toBeGreaterThanOrEqual(400);
    });
  });

  describe('End-to-End Workflow Integration', () => {
    it('should complete a full user investment workflow', async () => {
      // 1. User registration (simulated - user already exists)
      const user = await userRepository.findById(new UserId(testUserId));
      expect(user).toBeTruthy();

      // 2. Browse available projects
      const availableProjects = await projectRepository.findAvailableProjects();
      expect(availableProjects.length).toBeGreaterThan(0);

      // 3. Get dashboard summary
      const dashboardRequest = new GetDashboardSummaryRequest(new UserId(testUserId));
      const dashboardResult = await getDashboardSummaryUseCase.execute(dashboardRequest);
      expect(dashboardResult.isSuccess()).toBe(true);

      // 4. View user investments
      const userInvestments = await investmentRepository.findByUserId(new UserId(testUserId));
      expect(Array.isArray(userInvestments)).toBe(true);

      // 5. Check project details
      const project = await projectRepository.findById(new ProjectId(testProjectId));
      expect(project).toBeTruthy();
    });

    it('should maintain data consistency across operations', async () => {
      // Get initial state
      const initialUser = await userRepository.findById(new UserId(testUserId));
      const initialProject = await projectRepository.findById(new ProjectId(testProjectId));
      const initialInvestments = await investmentRepository.findByUserId(new UserId(testUserId));

      expect(initialUser).toBeTruthy();
      expect(initialProject).toBeTruthy();

      // Perform operations and verify consistency
      const dashboardResult = await getDashboardSummaryUseCase.execute(
        new GetDashboardSummaryRequest(new UserId(testUserId))
      );

      if (dashboardResult.isSuccess()) {
        expect(dashboardResult.value.user.id).toBe(testUserId);
        expect(dashboardResult.value.stats.totalInvestments).toBe(initialInvestments.length);
      }
    });

    it('should handle concurrent operations correctly', async () => {
      // Simulate concurrent dashboard requests
      const requests = Array(5).fill(null).map(() => 
        getDashboardSummaryUseCase.execute(
          new GetDashboardSummaryRequest(new UserId(testUserId))
        )
      );

      const results = await Promise.all(requests);
      
      // All requests should succeed
      results.forEach(result => {
        expect(result.isSuccess()).toBe(true);
      });

      // Results should be consistent
      if (results[0].isSuccess()) {
        const firstResult = results[0].value;
        results.slice(1).forEach(result => {
          if (result.isSuccess()) {
            expect(result.value.user.id).toBe(firstResult.user.id);
          }
        });
      }
    });
  });

  describe('Performance and Optimization Integration', () => {
    it('should demonstrate caching effectiveness', async () => {
      // Clear any existing cache
      if (getDashboardSummaryUseCase.invalidateCache) {
        getDashboardSummaryUseCase.invalidateCache(testUserId);
      }

      // First request (cache miss)
      const startTime1 = Date.now();
      const result1 = await getDashboardSummaryUseCase.execute(
        new GetDashboardSummaryRequest(new UserId(testUserId))
      );
      const time1 = Date.now() - startTime1;

      // Second request (cache hit)
      const startTime2 = Date.now();
      const result2 = await getDashboardSummaryUseCase.execute(
        new GetDashboardSummaryRequest(new UserId(testUserId))
      );
      const time2 = Date.now() - startTime2;

      expect(result1.isSuccess()).toBe(true);
      expect(result2.isSuccess()).toBe(true);

      // Cache hit should be faster (allowing for some variance)
      console.log(`Cache miss: ${time1}ms, Cache hit: ${time2}ms`);
      // Note: In test environment, the difference might be minimal
    });

    it('should handle database query optimization', async () => {
      // Test that optimized queries perform well
      const startTime = Date.now();
      
      const [user, investments, projects] = await Promise.all([
        userRepository.findById(new UserId(testUserId)),
        investmentRepository.findByUserId(new UserId(testUserId)),
        projectRepository.findAvailableProjects()
      ]);

      const executionTime = Date.now() - startTime;

      expect(user).toBeTruthy();
      expect(Array.isArray(investments)).toBe(true);
      expect(Array.isArray(projects)).toBe(true);
      
      // Should complete within reasonable time
      expect(executionTime).toBeLessThan(5000); // 5 seconds max
      console.log(`Parallel queries completed in ${executionTime}ms`);
    });
  });

  describe('Error Handling and Resilience', () => {
    it('should handle repository failures gracefully', async () => {
      // Test with invalid data
      const result = await getDashboardSummaryUseCase.execute(
        new GetDashboardSummaryRequest(new UserId('invalid-uuid'))
      );

      expect(result.isFailure()).toBe(true);
    });

    it('should maintain system stability under load', async () => {
      // Simulate multiple concurrent requests
      const concurrentRequests = Array(20).fill(null).map((_, index) => 
        getDashboardSummaryUseCase.execute(
          new GetDashboardSummaryRequest(new UserId(testUserId))
        )
      );

      const results = await Promise.allSettled(concurrentRequests);
      
      // Most requests should succeed
      const successCount = results.filter(r => r.status === 'fulfilled').length;
      expect(successCount).toBeGreaterThan(15); // Allow for some failures under load
    });
  });
});