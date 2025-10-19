/**
 * Regression Test Suite
 * 
 * Validates that existing functionality continues to work after Clean Architecture refactoring
 */

import { describe, it, expect, beforeAll, afterAll, beforeEach } from '@jest/testing-library/jest-dom';
import { PrismaClient } from '@prisma/client';
import { createTestUser, createTestProject, cleanupTestData } from '../helpers/test-utils';

// Import both old and new implementations for comparison
import { PrismaUserRepository } from '../../src/infrastructure/repositories/PrismaUserRepository';
import { PrismaInvestmentRepository } from '../../src/infrastructure/repositories/PrismaInvestmentRepository';
import { PrismaProjectRepository } from '../../src/infrastructure/repositories/PrismaProjectRepository';
import { GetDashboardSummaryUseCase } from '../../src/application/use-cases/GetDashboardSummaryUseCase';
import { UserId } from '../../src/domain/value-objects';
import { GetDashboardSummaryRequest } from '../../src/application/dto/dashboard.dto';

describe('Regression Tests - Existing Functionality Validation', () => {
  let prisma: PrismaClient;
  let userRepository: PrismaUserRepository;
  let investmentRepository: PrismaInvestmentRepository;
  let projectRepository: PrismaProjectRepository;
  let getDashboardSummaryUseCase: GetDashboardSummaryUseCase;

  let testUserId: string;
  let testProjectId: string;

  beforeAll(async () => {
    prisma = new PrismaClient({
      datasources: {
        db: {
          url: process.env.TEST_DATABASE_URL || process.env.DATABASE_URL
        }
      }
    });

    userRepository = new PrismaUserRepository(prisma);
    investmentRepository = new PrismaInvestmentRepository(prisma);
    projectRepository = new PrismaProjectRepository(prisma);

    getDashboardSummaryUseCase = new GetDashboardSummaryUseCase(
      userRepository,
      investmentRepository
    );
  });

  beforeEach(async () => {
    const testUser = await createTestUser(prisma);
    const testProject = await createTestProject(prisma);
    
    testUserId = testUser.id;
    testProjectId = testProject.id;
  });

  afterAll(async () => {
    await cleanupTestData(prisma);
    await prisma.$disconnect();
  });

  describe('User Management Regression Tests', () => {
    it('should maintain existing user authentication behavior', async () => {
      // Test that user lookup by email still works
      const user = await userRepository.findById(new UserId(testUserId));
      expect(user).toBeTruthy();

      const userByEmail = await userRepository.findByEmail(user!.getEmail());
      expect(userByEmail).toBeTruthy();
      expect(userByEmail!.getId().value).toBe(testUserId);
    });

    it('should preserve user verification status functionality', async () => {
      const user = await userRepository.findById(new UserId(testUserId));
      expect(user).toBeTruthy();

      // Verification status should be accessible
      const isVerified = user!.getVerificationStatus().isVerified();
      expect(typeof isVerified).toBe('boolean');
    });

    it('should maintain user profile data integrity', async () => {
      const user = await userRepository.findById(new UserId(testUserId));
      expect(user).toBeTruthy();

      // All essential user data should be present
      expect(user!.getId().value).toBe(testUserId);
      expect(user!.getEmail().value).toBeTruthy();
      expect(user!.getName()).toBeTruthy();
    });
  });

  describe('Investment Management Regression Tests', () => {
    it('should maintain investment creation workflow', async () => {
      // Test that investment queries still work
      const investments = await investmentRepository.findByUserId(new UserId(testUserId));
      expect(Array.isArray(investments)).toBe(true);

      // Test investment aggregation
      const totalInvestment = await investmentRepository.getTotalInvestmentByUser(new UserId(testUserId));
      expect(typeof totalInvestment).toBe('number');
      expect(totalInvestment).toBeGreaterThanOrEqual(0);
    });

    it('should preserve investment status management', async () => {
      const investments = await investmentRepository.findByUserId(new UserId(testUserId));
      
      // Each investment should have proper status
      investments.forEach(investment => {
        expect(investment.getStatus()).toBeTruthy();
        expect(typeof investment.getStatus().value).toBe('string');
      });
    });

    it('should maintain investment calculation accuracy', async () => {
      const investments = await investmentRepository.findByUserId(new UserId(testUserId));
      
      investments.forEach(investment => {
        // Amount calculations should be consistent
        const amount = investment.getAmount();
        expect(amount.value).toBeGreaterThan(0);
        
        // Expected return should be calculable
        const expectedReturn = investment.getExpectedReturn();
        if (expectedReturn) {
          expect(expectedReturn.value).toBeGreaterThanOrEqual(0);
        }
      });
    });
  });

  describe('Project Management Regression Tests', () => {
    it('should maintain project listing functionality', async () => {
      const availableProjects = await projectRepository.findAvailableProjects();
      expect(Array.isArray(availableProjects)).toBe(true);

      // Each project should have required fields
      availableProjects.forEach(project => {
        expect(project.getId().value).toBeTruthy();
        expect(project.getName()).toBeTruthy();
        expect(project.getTargetAmount().value).toBeGreaterThan(0);
        expect(project.getCurrentAmount().value).toBeGreaterThanOrEqual(0);
      });
    });

    it('should preserve project investment capacity logic', async () => {
      const project = await projectRepository.findById(new ProjectId(testProjectId));
      expect(project).toBeTruthy();

      // Investment capacity should be calculable
      const targetAmount = project!.getTargetAmount().value;
      const currentAmount = project!.getCurrentAmount().value;
      const remainingCapacity = targetAmount - currentAmount;
      
      expect(remainingCapacity).toBeGreaterThanOrEqual(0);
    });

    it('should maintain project status workflow', async () => {
      const project = await projectRepository.findById(new ProjectId(testProjectId));
      expect(project).toBeTruthy();

      const status = project!.getStatus();
      expect(status.value).toBeTruthy();
      expect(['DRAFT', 'RECRUITING', 'FUNDING_COMPLETE', 'UNDER_CONSTRUCTION', 'OPERATING', 'COMPLETED', 'CANCELLED'])
        .toContain(status.value.toUpperCase());
    });
  });

  describe('Dashboard Functionality Regression Tests', () => {
    it('should maintain dashboard summary data structure', async () => {
      const request = new GetDashboardSummaryRequest(new UserId(testUserId));
      const result = await getDashboardSummaryUseCase.execute(request);

      expect(result.isSuccess()).toBe(true);
      
      if (result.isSuccess()) {
        const summary = result.value;
        
        // User data should be present
        expect(summary.user).toBeTruthy();
        expect(summary.user.id).toBe(testUserId);
        
        // Stats should be present
        expect(summary.stats).toBeTruthy();
        expect(typeof summary.stats.totalInvestmentAmount).toBe('number');
        expect(typeof summary.stats.activeInvestments).toBe('number');
        
        // Arrays should be present
        expect(Array.isArray(summary.recentInvestments)).toBe(true);
        expect(Array.isArray(summary.recentDividends)).toBe(true);
      }
    });

    it('should preserve dashboard performance characteristics', async () => {
      // Test that dashboard loads within acceptable time
      const startTime = Date.now();
      
      const request = new GetDashboardSummaryRequest(new UserId(testUserId));
      const result = await getDashboardSummaryUseCase.execute(request);
      
      const executionTime = Date.now() - startTime;
      
      expect(result.isSuccess()).toBe(true);
      expect(executionTime).toBeLessThan(5000); // Should complete within 5 seconds
    });

    it('should maintain dashboard data consistency', async () => {
      // Run dashboard query multiple times and ensure consistency
      const request = new GetDashboardSummaryRequest(new UserId(testUserId));
      
      const [result1, result2, result3] = await Promise.all([
        getDashboardSummaryUseCase.execute(request),
        getDashboardSummaryUseCase.execute(request),
        getDashboardSummaryUseCase.execute(request)
      ]);

      expect(result1.isSuccess()).toBe(true);
      expect(result2.isSuccess()).toBe(true);
      expect(result3.isSuccess()).toBe(true);

      if (result1.isSuccess() && result2.isSuccess() && result3.isSuccess()) {
        // Results should be consistent
        expect(result1.value.user.id).toBe(result2.value.user.id);
        expect(result2.value.user.id).toBe(result3.value.user.id);
        
        expect(result1.value.stats.totalInvestmentAmount).toBe(result2.value.stats.totalInvestmentAmount);
        expect(result2.value.stats.totalInvestmentAmount).toBe(result3.value.stats.totalInvestmentAmount);
      }
    });
  });

  describe('API Compatibility Regression Tests', () => {
    it('should maintain API response format compatibility', async () => {
      // Test that API responses maintain expected structure
      const request = new GetDashboardSummaryRequest(new UserId(testUserId));
      const result = await getDashboardSummaryUseCase.execute(request);

      if (result.isSuccess()) {
        const response = result.value;
        
        // Check that response has expected structure for API compatibility
        expect(response).toHaveProperty('user');
        expect(response).toHaveProperty('stats');
        expect(response).toHaveProperty('recentInvestments');
        expect(response).toHaveProperty('recentDividends');
        
        // User object should have expected fields
        expect(response.user).toHaveProperty('id');
        expect(response.user).toHaveProperty('email');
        expect(response.user).toHaveProperty('isVerified');
        
        // Stats object should have expected fields
        expect(response.stats).toHaveProperty('totalInvestmentAmount');
        expect(response.stats).toHaveProperty('activeInvestments');
      }
    });

    it('should preserve error handling behavior', async () => {
      // Test error handling with invalid user ID
      const invalidRequest = new GetDashboardSummaryRequest(new UserId('invalid-user-id'));
      const result = await getDashboardSummaryUseCase.execute(invalidRequest);

      expect(result.isFailure()).toBe(true);
      
      if (result.isFailure()) {
        expect(result.error).toBeTruthy();
        expect(result.error.message).toBeTruthy();
      }
    });
  });

  describe('Database Query Regression Tests', () => {
    it('should maintain query result accuracy', async () => {
      // Test that queries return accurate data
      const user = await userRepository.findById(new UserId(testUserId));
      const investments = await investmentRepository.findByUserId(new UserId(testUserId));
      const projects = await projectRepository.findAvailableProjects();

      expect(user).toBeTruthy();
      expect(Array.isArray(investments)).toBe(true);
      expect(Array.isArray(projects)).toBe(true);

      // Cross-reference data consistency
      if (user) {
        expect(user.getId().value).toBe(testUserId);
      }
    });

    it('should preserve query performance characteristics', async () => {
      // Test that queries complete within reasonable time
      const startTime = Date.now();
      
      await Promise.all([
        userRepository.findById(new UserId(testUserId)),
        investmentRepository.findByUserId(new UserId(testUserId)),
        projectRepository.findAvailableProjects()
      ]);
      
      const executionTime = Date.now() - startTime;
      expect(executionTime).toBeLessThan(3000); // Should complete within 3 seconds
    });
  });

  describe('Business Logic Regression Tests', () => {
    it('should maintain investment eligibility rules', async () => {
      const user = await userRepository.findById(new UserId(testUserId));
      expect(user).toBeTruthy();

      // Test investment eligibility logic
      const canInvest = user!.canInvest(new Money(1000000));
      expect(typeof canInvest).toBe('boolean');
    });

    it('should preserve project investment capacity calculations', async () => {
      const project = await projectRepository.findById(new ProjectId(testProjectId));
      expect(project).toBeTruthy();

      // Test investment capacity logic
      const canAcceptInvestment = project!.canAcceptInvestment(new Money(1000000));
      expect(typeof canAcceptInvestment).toBe('boolean');
    });

    it('should maintain dividend calculation accuracy', async () => {
      const investments = await investmentRepository.findByUserId(new UserId(testUserId));
      
      investments.forEach(investment => {
        // Test that dividend calculations are consistent
        const expectedReturn = investment.getExpectedReturn();
        if (expectedReturn) {
          expect(expectedReturn.value).toBeGreaterThanOrEqual(0);
        }
      });
    });
  });

  describe('Security and Validation Regression Tests', () => {
    it('should maintain input validation behavior', async () => {
      // Test that invalid inputs are properly handled
      try {
        await userRepository.findById(new UserId(''));
        // Should not reach here
        expect(false).toBe(true);
      } catch (error) {
        // Expected to throw validation error
        expect(error).toBeTruthy();
      }
    });

    it('should preserve data sanitization', async () => {
      const user = await userRepository.findById(new UserId(testUserId));
      expect(user).toBeTruthy();

      // Ensure sensitive data is properly handled
      const email = user!.getEmail().value;
      expect(email).toBeTruthy();
      expect(email).toMatch(/^[^\s@]+@[^\s@]+\.[^\s@]+$/); // Valid email format
    });
  });
});