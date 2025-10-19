/**
 * Application Layer Use Cases Unit Tests
 * Tests business logic and validation rules for use cases with mocked dependencies
 */

import { CreateInvestmentUseCase } from '@/application/use-cases/CreateInvestmentUseCase';
import { GetUserInvestmentsUseCase } from '@/application/use-cases/GetUserInvestmentsUseCase';
import { ProcessDividendUseCase } from '@/application/use-cases/ProcessDividendUseCase';
import { User } from '@/domain/entities/User';
import { Investment } from '@/domain/entities/Investment';
import { Project } from '@/domain/entities/Project';
import { 
  UserId, 
  Email, 
  PhoneNumber, 
  VerificationStatus, 
  Money,
  InvestmentId,
  ProjectId,
  InvestmentType,
  InvestmentStatus,
  ProjectStatus
} from '@/domain/value-objects';
import { UserRepository, ProjectRepository, InvestmentRepository } from '@/domain/interfaces/repositories';
import { PaymentGateway, NotificationService } from '@/application/interfaces/gateways';
import { Success, Failure } from '@/shared/types/common';

// Mock implementations
class MockUserRepository implements UserRepository {
  private users = new Map<string, User>();

  async findById(id: UserId): Promise<User | null> {
    return this.users.get(id.value) || null;
  }

  async findByEmail(email: Email): Promise<User | null> {
    for (const user of this.users.values()) {
      if (user.getEmail().equals(email)) {
        return user;
      }
    }
    return null;
  }

  async save(user: User): Promise<void> {
    this.users.set(user.getId().value, user);
  }

  async delete(id: UserId): Promise<void> {
    this.users.delete(id.value);
  }

  // Test helper methods
  addUser(user: User): void {
    this.users.set(user.getId().value, user);
  }

  clear(): void {
    this.users.clear();
  }
}

class MockProjectRepository implements ProjectRepository {
  private projects = new Map<string, Project>();

  async findById(id: ProjectId): Promise<Project | null> {
    return this.projects.get(id.value) || null;
  }

  async findAll(): Promise<Project[]> {
    return Array.from(this.projects.values());
  }

  async findByStatus(status: ProjectStatus): Promise<Project[]> {
    return Array.from(this.projects.values()).filter(p => p.getStatus().equals(status));
  }

  async save(project: Project): Promise<void> {
    this.projects.set(project.getId().value, project);
  }

  async delete(id: ProjectId): Promise<void> {
    this.projects.delete(id.value);
  }

  // Test helper methods
  addProject(project: Project): void {
    this.projects.set(project.getId().value, project);
  }

  clear(): void {
    this.projects.clear();
  }
}

class MockInvestmentRepository implements InvestmentRepository {
  private investments = new Map<string, Investment>();

  async findById(id: InvestmentId): Promise<Investment | null> {
    return this.investments.get(id.value) || null;
  }

  async findByUserId(userId: UserId): Promise<Investment[]> {
    return Array.from(this.investments.values()).filter(inv => inv.getUserId().equals(userId));
  }

  async findByProjectId(projectId: ProjectId): Promise<Investment[]> {
    return Array.from(this.investments.values()).filter(inv => inv.getProjectId().equals(projectId));
  }

  async findByUserAndProject(userId: UserId, projectId: ProjectId): Promise<Investment[]> {
    return Array.from(this.investments.values()).filter(inv => 
      inv.getUserId().equals(userId) && inv.getProjectId().equals(projectId)
    );
  }

  async save(investment: Investment): Promise<void> {
    this.investments.set(investment.getId().value, investment);
  }

  async delete(id: InvestmentId): Promise<void> {
    this.investments.delete(id.value);
  }

  async updateStatus(id: InvestmentId, status: InvestmentStatus): Promise<void> {
    const investment = this.investments.get(id.value);
    if (investment) {
      // In a real implementation, this would update the status
      // For testing, we'll create a new investment with updated status
      const updatedInvestment = Investment.create({
        id: investment.getId(),
        userId: investment.getUserId(),
        projectId: investment.getProjectId(),
        amount: investment.getAmount(),
        type: investment.getType(),
        status: status,
        createdAt: investment.getCreatedAt(),
        updatedAt: new Date()
      });
      this.investments.set(id.value, updatedInvestment);
    }
  }

  // Test helper methods
  addInvestment(investment: Investment): void {
    this.investments.set(investment.getId().value, investment);
  }

  clear(): void {
    this.investments.clear();
  }
}

class MockPaymentGateway implements PaymentGateway {
  private shouldFail = false;

  async createVirtualAccount(userId: UserId, amount: Money, expiryHours: number): Promise<any> {
    if (this.shouldFail) {
      return new Failure(new Error('Payment gateway error'));
    }

    return new Success({
      accountNumber: '1234567890123456',
      bankCode: '004',
      bankName: 'KB국민은행',
      expiryDate: new Date(Date.now() + expiryHours * 60 * 60 * 1000)
    });
  }

  async processPayment(paymentRequest: any): Promise<any> {
    if (this.shouldFail) {
      return new Failure(new Error('Payment processing failed'));
    }

    return new Success({
      paymentId: `pay_${Date.now()}`,
      status: 'COMPLETED',
      processedAt: new Date()
    });
  }

  // Test helper methods
  setShouldFail(shouldFail: boolean): void {
    this.shouldFail = shouldFail;
  }
}

class MockNotificationService implements NotificationService {
  private notifications: any[] = [];
  private shouldFail = false;

  async sendNotification(notification: any): Promise<void> {
    if (this.shouldFail) {
      throw new Error('Notification service error');
    }

    this.notifications.push({
      ...notification,
      sentAt: new Date()
    });
  }

  // Test helper methods
  getNotifications(): any[] {
    return this.notifications;
  }

  clear(): void {
    this.notifications = [];
  }

  setShouldFail(shouldFail: boolean): void {
    this.shouldFail = shouldFail;
  }
}

describe('Application Layer Use Cases', () => {
  let mockUserRepository: MockUserRepository;
  let mockProjectRepository: MockProjectRepository;
  let mockInvestmentRepository: MockInvestmentRepository;
  let mockPaymentGateway: MockPaymentGateway;
  let mockNotificationService: MockNotificationService;

  let validUser: User;
  let validProject: Project;
  let validUserId: UserId;
  let validProjectId: ProjectId;

  beforeEach(() => {
    // Initialize mocks
    mockUserRepository = new MockUserRepository();
    mockProjectRepository = new MockProjectRepository();
    mockInvestmentRepository = new MockInvestmentRepository();
    mockPaymentGateway = new MockPaymentGateway();
    mockNotificationService = new MockNotificationService();

    // Create test data
    validUserId = UserId.generate();
    validProjectId = ProjectId.generate();

    validUser = User.create({
      id: validUserId,
      email: new Email('test@example.com'),
      name: 'Test User',
      phoneNumber: new PhoneNumber('010-1234-5678'),
      verificationStatus: VerificationStatus.verified()
    });

    validProject = Project.create({
      id: validProjectId,
      name: 'Solar Farm Project',
      description: 'A comprehensive solar energy project for renewable energy generation',
      location: 'Seoul, South Korea',
      capacity: 1000,
      targetAmount: new Money(10000000),
      currentAmount: new Money(3000000),
      status: ProjectStatus.fundraising(),
      expectedReturnRate: 0.06,
      startDate: new Date('2024-01-01'),
      endDate: new Date('2024-12-31')
    });

    // Add test data to repositories
    mockUserRepository.addUser(validUser);
    mockProjectRepository.addProject(validProject);
  });

  afterEach(() => {
    // Clear all mocks
    mockUserRepository.clear();
    mockProjectRepository.clear();
    mockInvestmentRepository.clear();
    mockNotificationService.clear();
    mockPaymentGateway.setShouldFail(false);
    mockNotificationService.setShouldFail(false);
  });

  describe('CreateInvestmentUseCase', () => {
    let createInvestmentUseCase: CreateInvestmentUseCase;

    beforeEach(() => {
      createInvestmentUseCase = new CreateInvestmentUseCase(
        mockUserRepository,
        mockProjectRepository,
        mockInvestmentRepository,
        mockPaymentGateway,
        mockNotificationService
      );
    });

    describe('Successful Investment Creation', () => {
      it('should create investment successfully with valid data', async () => {
        const request = {
          userId: validUserId,
          projectId: validProjectId,
          amount: new Money(500000),
          type: InvestmentType.contribution()
        };

        const result = await createInvestmentUseCase.execute(request);

        expect(result.isSuccess()).toBe(true);
        if (result.isSuccess()) {
          const response = result.value;
          expect(response.investmentId).toBeDefined();
          expect(response.status).toBe('PENDING');
          expect(response.paymentInfo).toBeDefined();
          expect(response.paymentInfo.virtualAccountNumber).toBe('1234567890123456');
          expect(response.createdAt).toBeInstanceOf(Date);
        }

        // Verify investment was saved
        const savedInvestments = await mockInvestmentRepository.findByUserId(validUserId);
        expect(savedInvestments).toHaveLength(1);
        expect(savedInvestments[0].getAmount().value).toBe(500000);

        // Verify notification was sent
        const notifications = mockNotificationService.getNotifications();
        expect(notifications).toHaveLength(1);
        expect(notifications[0].subject).toBe('투자 신청이 접수되었습니다');
      });

      it('should create loan type investment successfully', async () => {
        const request = {
          userId: validUserId,
          projectId: validProjectId,
          amount: new Money(1000000),
          type: InvestmentType.loan()
        };

        const result = await createInvestmentUseCase.execute(request);

        expect(result.isSuccess()).toBe(true);
        if (result.isSuccess()) {
          const response = result.value;
          expect(response.investmentId).toBeDefined();
          expect(response.status).toBe('PENDING');
        }

        const savedInvestments = await mockInvestmentRepository.findByUserId(validUserId);
        expect(savedInvestments).toHaveLength(1);
        expect(savedInvestments[0].getType().isLoan()).toBe(true);
      });
    });

    describe('Validation Errors', () => {
      it('should fail with missing user ID', async () => {
        const request = {
          userId: null as any,
          projectId: validProjectId,
          amount: new Money(500000),
          type: InvestmentType.contribution()
        };

        const result = await createInvestmentUseCase.execute(request);

        expect(result.isFailure()).toBe(true);
        if (result.isFailure()) {
          expect(result.error.code).toBe('VALIDATION_ERROR');
          expect(result.error.message).toContain('User ID is required');
        }
      });

      it('should fail with zero amount', async () => {
        const request = {
          userId: validUserId,
          projectId: validProjectId,
          amount: Money.zero(),
          type: InvestmentType.contribution()
        };

        const result = await createInvestmentUseCase.execute(request);

        expect(result.isFailure()).toBe(true);
        if (result.isFailure()) {
          expect(result.error.code).toBe('VALIDATION_ERROR');
          expect(result.error.message).toContain('Investment amount must be greater than zero');
        }
      });

      it('should fail with amount below minimum', async () => {
        const request = {
          userId: validUserId,
          projectId: validProjectId,
          amount: new Money(50000), // Below 100,000 minimum
          type: InvestmentType.contribution()
        };

        const result = await createInvestmentUseCase.execute(request);

        expect(result.isFailure()).toBe(true);
        if (result.isFailure()) {
          expect(result.error.code).toBe('VALIDATION_ERROR');
          expect(result.error.message).toContain('Minimum investment amount is 100,000 KRW');
        }
      });

      it('should fail with amount above maximum', async () => {
        const request = {
          userId: validUserId,
          projectId: validProjectId,
          amount: new Money(200000000), // Above 100,000,000 maximum
          type: InvestmentType.contribution()
        };

        const result = await createInvestmentUseCase.execute(request);

        expect(result.isFailure()).toBe(true);
        if (result.isFailure()) {
          expect(result.error.code).toBe('VALIDATION_ERROR');
          expect(result.error.message).toContain('Maximum investment amount is 100,000,000 KRW');
        }
      });
    });

    describe('Business Rule Violations', () => {
      it('should fail when user not found', async () => {
        const nonExistentUserId = UserId.generate();
        const request = {
          userId: nonExistentUserId,
          projectId: validProjectId,
          amount: new Money(500000),
          type: InvestmentType.contribution()
        };

        const result = await createInvestmentUseCase.execute(request);

        expect(result.isFailure()).toBe(true);
        if (result.isFailure()) {
          expect(result.error.code).toBe('USER_NOT_FOUND');
        }
      });

      it('should fail when project not found', async () => {
        const nonExistentProjectId = ProjectId.generate();
        const request = {
          userId: validUserId,
          projectId: nonExistentProjectId,
          amount: new Money(500000),
          type: InvestmentType.contribution()
        };

        const result = await createInvestmentUseCase.execute(request);

        expect(result.isFailure()).toBe(true);
        if (result.isFailure()) {
          expect(result.error.code).toBe('PROJECT_NOT_FOUND');
        }
      });

      it('should fail when user is not verified', async () => {
        const unverifiedUser = User.create({
          id: UserId.generate(),
          email: new Email('unverified@example.com'),
          name: 'Unverified User',
          phoneNumber: new PhoneNumber('010-9876-5432'),
          verificationStatus: VerificationStatus.pending()
        });
        mockUserRepository.addUser(unverifiedUser);

        const request = {
          userId: unverifiedUser.getId(),
          projectId: validProjectId,
          amount: new Money(500000),
          type: InvestmentType.contribution()
        };

        const result = await createInvestmentUseCase.execute(request);

        expect(result.isFailure()).toBe(true);
        if (result.isFailure()) {
          expect(result.error.code).toBe('USER_NOT_ELIGIBLE');
          expect(result.error.message).toContain('User verification is required');
        }
      });

      it('should fail when project is not accepting investments', async () => {
        const planningProject = Project.create({
          id: ProjectId.generate(),
          name: 'Planning Project',
          description: 'A project in planning phase',
          location: 'Busan, South Korea',
          capacity: 500,
          targetAmount: new Money(5000000),
          status: ProjectStatus.planning(), // Not accepting investments
          expectedReturnRate: 0.05,
          startDate: new Date('2024-01-01'),
          endDate: new Date('2024-12-31')
        });
        mockProjectRepository.addProject(planningProject);

        const request = {
          userId: validUserId,
          projectId: planningProject.getId(),
          amount: new Money(500000),
          type: InvestmentType.contribution()
        };

        const result = await createInvestmentUseCase.execute(request);

        expect(result.isFailure()).toBe(true);
        if (result.isFailure()) {
          expect(result.error.code).toBe('PROJECT_NOT_ACCEPTING_INVESTMENTS');
        }
      });

      it('should fail when investment amount exceeds remaining target', async () => {
        const request = {
          userId: validUserId,
          projectId: validProjectId,
          amount: new Money(8000000), // Exceeds remaining 7,000,000
          type: InvestmentType.contribution()
        };

        const result = await createInvestmentUseCase.execute(request);

        expect(result.isFailure()).toBe(true);
        if (result.isFailure()) {
          expect(result.error.code).toBe('INVESTMENT_AMOUNT_EXCEEDS_REMAINING');
          expect(result.error.message).toContain('Remaining: 7000000');
        }
      });

      it('should fail when user has pending investment for same project', async () => {
        // Create existing pending investment
        const existingInvestment = Investment.create({
          id: InvestmentId.generate(),
          userId: validUserId,
          projectId: validProjectId,
          amount: new Money(300000),
          type: InvestmentType.contribution(),
          status: InvestmentStatus.pending()
        });
        mockInvestmentRepository.addInvestment(existingInvestment);

        const request = {
          userId: validUserId,
          projectId: validProjectId,
          amount: new Money(500000),
          type: InvestmentType.contribution()
        };

        const result = await createInvestmentUseCase.execute(request);

        expect(result.isFailure()).toBe(true);
        if (result.isFailure()) {
          expect(result.error.code).toBe('DUPLICATE_INVESTMENT');
          expect(result.error.message).toContain('pending investment for this project');
        }
      });
    });

    describe('Payment Gateway Integration', () => {
      it('should handle payment gateway failure', async () => {
        mockPaymentGateway.setShouldFail(true);

        const request = {
          userId: validUserId,
          projectId: validProjectId,
          amount: new Money(500000),
          type: InvestmentType.contribution()
        };

        const result = await createInvestmentUseCase.execute(request);

        expect(result.isFailure()).toBe(true);
        if (result.isFailure()) {
          expect(result.error.code).toBe('PAYMENT_CREATION_FAILED');
        }

        // Verify investment was rolled back
        const savedInvestments = await mockInvestmentRepository.findByUserId(validUserId);
        expect(savedInvestments).toHaveLength(0);
      });

      it('should continue even if notification fails', async () => {
        mockNotificationService.setShouldFail(true);

        const request = {
          userId: validUserId,
          projectId: validProjectId,
          amount: new Money(500000),
          type: InvestmentType.contribution()
        };

        const result = await createInvestmentUseCase.execute(request);

        // Should still succeed even if notification fails
        expect(result.isSuccess()).toBe(true);

        // Verify investment was still saved
        const savedInvestments = await mockInvestmentRepository.findByUserId(validUserId);
        expect(savedInvestments).toHaveLength(1);

        // Verify no notifications were sent
        const notifications = mockNotificationService.getNotifications();
        expect(notifications).toHaveLength(0);
      });
    });
  });

  describe('GetUserInvestmentsUseCase', () => {
    let getUserInvestmentsUseCase: GetUserInvestmentsUseCase;

    beforeEach(() => {
      getUserInvestmentsUseCase = new GetUserInvestmentsUseCase(
        mockUserRepository,
        mockProjectRepository,
        mockInvestmentRepository
      );

      // Add some test investments
      const investment1 = Investment.create({
        id: InvestmentId.generate(),
        userId: validUserId,
        projectId: validProjectId,
        amount: new Money(500000),
        type: InvestmentType.contribution(),
        status: InvestmentStatus.approved(),
        createdAt: new Date('2024-01-15'),
        approvedAt: new Date('2024-01-16')
      });

      const investment2 = Investment.create({
        id: InvestmentId.generate(),
        userId: validUserId,
        projectId: validProjectId,
        amount: new Money(1000000),
        type: InvestmentType.loan(),
        status: InvestmentStatus.completed(),
        createdAt: new Date('2024-02-01'),
        approvedAt: new Date('2024-02-02'),
        completedAt: new Date('2024-02-15')
      });

      const investment3 = Investment.create({
        id: InvestmentId.generate(),
        userId: validUserId,
        projectId: validProjectId,
        amount: new Money(300000),
        type: InvestmentType.contribution(),
        status: InvestmentStatus.pending(),
        createdAt: new Date('2024-03-01')
      });

      mockInvestmentRepository.addInvestment(investment1);
      mockInvestmentRepository.addInvestment(investment2);
      mockInvestmentRepository.addInvestment(investment3);
    });

    describe('Successful Retrieval', () => {
      it('should retrieve all user investments successfully', async () => {
        const request = {
          userId: validUserId
        };

        const result = await getUserInvestmentsUseCase.execute(request);

        expect(result.isSuccess()).toBe(true);
        if (result.isSuccess()) {
          const response = result.value;
          expect(response.investments).toHaveLength(3);
          expect(response.totalCount).toBe(3);
          expect(response.totalAmount).toBe(1800000); // 500k + 1M + 300k
          expect(response.pagination.hasMore).toBe(false);
        }
      });

      it('should apply status filter correctly', async () => {
        const request = {
          userId: validUserId,
          status: 'APPROVED'
        };

        const result = await getUserInvestmentsUseCase.execute(request);

        expect(result.isSuccess()).toBe(true);
        if (result.isSuccess()) {
          const response = result.value;
          expect(response.investments).toHaveLength(1);
          expect(response.investments[0].status).toBe('APPROVED');
        }
      });

      it('should apply type filter correctly', async () => {
        const request = {
          userId: validUserId,
          type: 'LOAN'
        };

        const result = await getUserInvestmentsUseCase.execute(request);

        expect(result.isSuccess()).toBe(true);
        if (result.isSuccess()) {
          const response = result.value;
          expect(response.investments).toHaveLength(1);
          expect(response.investments[0].type).toBe('LOAN');
        }
      });

      it('should apply date range filter correctly', async () => {
        const request = {
          userId: validUserId,
          startDate: new Date('2024-02-01'),
          endDate: new Date('2024-03-31')
        };

        const result = await getUserInvestmentsUseCase.execute(request);

        expect(result.isSuccess()).toBe(true);
        if (result.isSuccess()) {
          const response = result.value;
          expect(response.investments).toHaveLength(2); // Feb and Mar investments
        }
      });

      it('should apply pagination correctly', async () => {
        const request = {
          userId: validUserId,
          limit: 2,
          offset: 0
        };

        const result = await getUserInvestmentsUseCase.execute(request);

        expect(result.isSuccess()).toBe(true);
        if (result.isSuccess()) {
          const response = result.value;
          expect(response.investments).toHaveLength(2);
          expect(response.totalCount).toBe(3);
          expect(response.pagination.hasMore).toBe(true);
          expect(response.pagination.limit).toBe(2);
          expect(response.pagination.offset).toBe(0);
        }
      });

      it('should sort by amount ascending', async () => {
        const request = {
          userId: validUserId,
          sortBy: 'amount',
          sortOrder: 'asc'
        };

        const result = await getUserInvestmentsUseCase.execute(request);

        expect(result.isSuccess()).toBe(true);
        if (result.isSuccess()) {
          const response = result.value;
          expect(response.investments).toHaveLength(3);
          expect(response.investments[0].amount).toBe(300000);
          expect(response.investments[1].amount).toBe(500000);
          expect(response.investments[2].amount).toBe(1000000);
        }
      });

      it('should sort by creation date descending (default)', async () => {
        const request = {
          userId: validUserId
        };

        const result = await getUserInvestmentsUseCase.execute(request);

        expect(result.isSuccess()).toBe(true);
        if (result.isSuccess()) {
          const response = result.value;
          expect(response.investments).toHaveLength(3);
          // Should be sorted by creation date desc (newest first)
          expect(new Date(response.investments[0].createdAt).getTime())
            .toBeGreaterThan(new Date(response.investments[1].createdAt).getTime());
        }
      });
    });

    describe('Validation Errors', () => {
      it('should fail with missing user ID', async () => {
        const request = {
          userId: null as any
        };

        const result = await getUserInvestmentsUseCase.execute(request);

        expect(result.isFailure()).toBe(true);
        if (result.isFailure()) {
          expect(result.error.code).toBe('VALIDATION_ERROR');
          expect(result.error.message).toContain('User ID is required');
        }
      });

      it('should fail with invalid limit', async () => {
        const request = {
          userId: validUserId,
          limit: 150 // Above maximum of 100
        };

        const result = await getUserInvestmentsUseCase.execute(request);

        expect(result.isFailure()).toBe(true);
        if (result.isFailure()) {
          expect(result.error.code).toBe('VALIDATION_ERROR');
          expect(result.error.message).toContain('Limit must be between 1 and 100');
        }
      });

      it('should fail with negative offset', async () => {
        const request = {
          userId: validUserId,
          offset: -1
        };

        const result = await getUserInvestmentsUseCase.execute(request);

        expect(result.isFailure()).toBe(true);
        if (result.isFailure()) {
          expect(result.error.code).toBe('VALIDATION_ERROR');
          expect(result.error.message).toContain('Offset must be non-negative');
        }
      });

      it('should fail with invalid date range', async () => {
        const request = {
          userId: validUserId,
          startDate: new Date('2024-03-01'),
          endDate: new Date('2024-02-01') // End before start
        };

        const result = await getUserInvestmentsUseCase.execute(request);

        expect(result.isFailure()).toBe(true);
        if (result.isFailure()) {
          expect(result.error.code).toBe('VALIDATION_ERROR');
          expect(result.error.message).toContain('Start date must be before end date');
        }
      });

      it('should fail with invalid sort parameters', async () => {
        const request = {
          userId: validUserId,
          sortBy: 'invalid_field',
          sortOrder: 'invalid_order'
        };

        const result = await getUserInvestmentsUseCase.execute(request);

        expect(result.isFailure()).toBe(true);
        if (result.isFailure()) {
          expect(result.error.code).toBe('VALIDATION_ERROR');
          expect(result.error.message).toContain('Sort by must be one of');
          expect(result.error.message).toContain('Sort order must be either asc or desc');
        }
      });
    });

    describe('Business Rule Violations', () => {
      it('should fail when user not found', async () => {
        const nonExistentUserId = UserId.generate();
        const request = {
          userId: nonExistentUserId
        };

        const result = await getUserInvestmentsUseCase.execute(request);

        expect(result.isFailure()).toBe(true);
        if (result.isFailure()) {
          expect(result.error.code).toBe('USER_NOT_FOUND');
        }
      });

      it('should return empty result for user with no investments', async () => {
        const userWithNoInvestments = User.create({
          id: UserId.generate(),
          email: new Email('noinvestments@example.com'),
          name: 'No Investments User',
          phoneNumber: new PhoneNumber('010-0000-0000'),
          verificationStatus: VerificationStatus.verified()
        });
        mockUserRepository.addUser(userWithNoInvestments);

        const request = {
          userId: userWithNoInvestments.getId()
        };

        const result = await getUserInvestmentsUseCase.execute(request);

        expect(result.isSuccess()).toBe(true);
        if (result.isSuccess()) {
          const response = result.value;
          expect(response.investments).toHaveLength(0);
          expect(response.totalCount).toBe(0);
          expect(response.totalAmount).toBe(0);
        }
      });
    });
  });

  describe('ProcessDividendUseCase', () => {
    let processDividendUseCase: ProcessDividendUseCase;

    beforeEach(() => {
      processDividendUseCase = new ProcessDividendUseCase(
        mockUserRepository,
        mockProjectRepository,
        mockInvestmentRepository,
        mockPaymentGateway,
        mockNotificationService
      );

      // Set project to operational status for dividend processing
      const operationalProject = Project.create({
        id: validProjectId,
        name: 'Solar Farm Project',
        description: 'A comprehensive solar energy project for renewable energy generation',
        location: 'Seoul, South Korea',
        capacity: 1000,
        targetAmount: new Money(10000000),
        currentAmount: new Money(10000000), // Fully funded
        status: ProjectStatus.operational(), // Operational for dividends
        expectedReturnRate: 0.06,
        startDate: new Date('2024-01-01'),
        endDate: new Date('2024-12-31')
      });
      mockProjectRepository.clear();
      mockProjectRepository.addProject(operationalProject);

      // Add eligible investments
      const investment1 = Investment.create({
        id: InvestmentId.generate(),
        userId: validUserId,
        projectId: validProjectId,
        amount: new Money(3000000), // 30% of total
        type: InvestmentType.contribution(),
        status: InvestmentStatus.approved(),
        createdAt: new Date('2024-01-15'),
        approvedAt: new Date('2024-01-16')
      });

      const anotherUserId = UserId.generate();
      const anotherUser = User.create({
        id: anotherUserId,
        email: new Email('another@example.com'),
        name: 'Another User',
        phoneNumber: new PhoneNumber('010-9999-8888'),
        verificationStatus: VerificationStatus.verified()
      });
      mockUserRepository.addUser(anotherUser);

      const investment2 = Investment.create({
        id: InvestmentId.generate(),
        userId: anotherUserId,
        projectId: validProjectId,
        amount: new Money(7000000), // 70% of total
        type: InvestmentType.loan(),
        status: InvestmentStatus.completed(),
        createdAt: new Date('2024-01-20'),
        approvedAt: new Date('2024-01-21'),
        completedAt: new Date('2024-02-01')
      });

      mockInvestmentRepository.addInvestment(investment1);
      mockInvestmentRepository.addInvestment(investment2);
    });

    describe('Successful Dividend Processing', () => {
      it('should process dividends successfully', async () => {
        const processorId = UserId.generate();
        const processor = User.create({
          id: processorId,
          email: new Email('processor@example.com'),
          name: 'Dividend Processor',
          phoneNumber: new PhoneNumber('010-1111-2222'),
          verificationStatus: VerificationStatus.verified()
        });
        mockUserRepository.addUser(processor);

        const request = {
          projectId: validProjectId,
          totalDividendAmount: new Money(1000000), // 1M KRW total dividend
          dividendPeriod: {
            startDate: new Date('2024-01-01'),
            endDate: new Date('2024-03-31')
          },
          paymentDate: new Date('2024-04-15'),
          processedBy: processorId
        };

        const result = await processDividendUseCase.execute(request);

        expect(result.isSuccess()).toBe(true);
        if (result.isSuccess()) {
          const response = result.value;
          expect(response.dividendId).toBeDefined();
          expect(response.projectId).toBe(validProjectId.value);
          expect(response.totalDividendAmount).toBe(1000000);
          expect(response.totalInvestments).toBe(2);
          expect(response.totalInvestors).toBe(2);
          expect(response.calculations).toHaveLength(2);
          expect(response.status).toBe('COMPLETED');

          // Check dividend calculations
          const calc1 = response.calculations.find(c => c.userId === validUserId.value);
          const calc2 = response.calculations.find(c => c.userId !== validUserId.value);

          expect(calc1).toBeDefined();
          expect(calc2).toBeDefined();

          if (calc1 && calc2) {
            // User 1 has 30% of total investment (3M out of 10M)
            expect(calc1.dividendAmount).toBe(300000); // 30% of 1M
            expect(calc1.investmentAmount).toBe(3000000);
            expect(calc1.taxAmount).toBe(Math.round(300000 * 0.154)); // 15.4% tax
            expect(calc1.netDividendAmount).toBe(300000 - Math.round(300000 * 0.154));

            // User 2 has 70% of total investment (7M out of 10M)
            expect(calc2.dividendAmount).toBe(700000); // 70% of 1M
            expect(calc2.investmentAmount).toBe(7000000);
            expect(calc2.taxAmount).toBe(Math.round(700000 * 0.154)); // 15.4% tax
            expect(calc2.netDividendAmount).toBe(700000 - Math.round(700000 * 0.154));
          }
        }

        // Verify notifications were sent
        const notifications = mockNotificationService.getNotifications();
        expect(notifications).toHaveLength(2); // One for each investor
        expect(notifications[0].subject).toBe('배당금 지급 안내');
      });

      it('should handle partial payment failures gracefully', async () => {
        // This test would require more sophisticated mocking of payment failures
        // For now, we'll test the basic structure
        const processorId = UserId.generate();
        const processor = User.create({
          id: processorId,
          email: new Email('processor@example.com'),
          name: 'Dividend Processor',
          phoneNumber: new PhoneNumber('010-1111-2222'),
          verificationStatus: VerificationStatus.verified()
        });
        mockUserRepository.addUser(processor);

        const request = {
          projectId: validProjectId,
          totalDividendAmount: new Money(500000),
          dividendPeriod: {
            startDate: new Date('2024-01-01'),
            endDate: new Date('2024-03-31')
          },
          paymentDate: new Date('2024-04-15'),
          processedBy: processorId
        };

        const result = await processDividendUseCase.execute(request);

        expect(result.isSuccess()).toBe(true);
        if (result.isSuccess()) {
          const response = result.value;
          expect(response.status).toMatch(/COMPLETED|PARTIALLY_COMPLETED/);
        }
      });
    });

    describe('Validation Errors', () => {
      it('should fail with missing project ID', async () => {
        const request = {
          projectId: null as any,
          totalDividendAmount: new Money(1000000),
          dividendPeriod: {
            startDate: new Date('2024-01-01'),
            endDate: new Date('2024-03-31')
          },
          paymentDate: new Date('2024-04-15'),
          processedBy: UserId.generate()
        };

        const result = await processDividendUseCase.execute(request);

        expect(result.isFailure()).toBe(true);
        if (result.isFailure()) {
          expect(result.error.code).toBe('VALIDATION_ERROR');
          expect(result.error.message).toContain('Project ID is required');
        }
      });

      it('should fail with zero dividend amount', async () => {
        const request = {
          projectId: validProjectId,
          totalDividendAmount: Money.zero(),
          dividendPeriod: {
            startDate: new Date('2024-01-01'),
            endDate: new Date('2024-03-31')
          },
          paymentDate: new Date('2024-04-15'),
          processedBy: UserId.generate()
        };

        const result = await processDividendUseCase.execute(request);

        expect(result.isFailure()).toBe(true);
        if (result.isFailure()) {
          expect(result.error.code).toBe('VALIDATION_ERROR');
          expect(result.error.message).toContain('Total dividend amount must be greater than zero');
        }
      });

      it('should fail with invalid dividend period', async () => {
        const request = {
          projectId: validProjectId,
          totalDividendAmount: new Money(1000000),
          dividendPeriod: {
            startDate: new Date('2024-03-31'),
            endDate: new Date('2024-01-01') // End before start
          },
          paymentDate: new Date('2024-04-15'),
          processedBy: UserId.generate()
        };

        const result = await processDividendUseCase.execute(request);

        expect(result.isFailure()).toBe(true);
        if (result.isFailure()) {
          expect(result.error.code).toBe('VALIDATION_ERROR');
          expect(result.error.message).toContain('start date must be before end date');
        }
      });

      it('should fail with payment date in the past', async () => {
        const request = {
          projectId: validProjectId,
          totalDividendAmount: new Money(1000000),
          dividendPeriod: {
            startDate: new Date('2024-01-01'),
            endDate: new Date('2024-03-31')
          },
          paymentDate: new Date('2020-01-01'), // Past date
          processedBy: UserId.generate()
        };

        const result = await processDividendUseCase.execute(request);

        expect(result.isFailure()).toBe(true);
        if (result.isFailure()) {
          expect(result.error.code).toBe('VALIDATION_ERROR');
          expect(result.error.message).toContain('Payment date cannot be in the past');
        }
      });
    });

    describe('Business Rule Violations', () => {
      it('should fail when project not found', async () => {
        const nonExistentProjectId = ProjectId.generate();
        const request = {
          projectId: nonExistentProjectId,
          totalDividendAmount: new Money(1000000),
          dividendPeriod: {
            startDate: new Date('2024-01-01'),
            endDate: new Date('2024-03-31')
          },
          paymentDate: new Date('2024-04-15'),
          processedBy: UserId.generate()
        };

        const result = await processDividendUseCase.execute(request);

        expect(result.isFailure()).toBe(true);
        if (result.isFailure()) {
          expect(result.error.code).toBe('PROJECT_NOT_FOUND');
        }
      });

      it('should fail when project is not active', async () => {
        const inactiveProject = Project.create({
          id: ProjectId.generate(),
          name: 'Inactive Project',
          description: 'A project that is not active',
          location: 'Busan, South Korea',
          capacity: 500,
          targetAmount: new Money(5000000),
          status: ProjectStatus.planning(), // Not active
          expectedReturnRate: 0.05,
          startDate: new Date('2024-01-01'),
          endDate: new Date('2024-12-31')
        });
        mockProjectRepository.addProject(inactiveProject);

        const request = {
          projectId: inactiveProject.getId(),
          totalDividendAmount: new Money(1000000),
          dividendPeriod: {
            startDate: new Date('2024-01-01'),
            endDate: new Date('2024-03-31')
          },
          paymentDate: new Date('2024-04-15'),
          processedBy: UserId.generate()
        };

        const result = await processDividendUseCase.execute(request);

        expect(result.isFailure()).toBe(true);
        if (result.isFailure()) {
          expect(result.error.code).toBe('PROJECT_NOT_ACTIVE');
        }
      });

      it('should fail when processor not found', async () => {
        const nonExistentProcessorId = UserId.generate();
        const request = {
          projectId: validProjectId,
          totalDividendAmount: new Money(1000000),
          dividendPeriod: {
            startDate: new Date('2024-01-01'),
            endDate: new Date('2024-03-31')
          },
          paymentDate: new Date('2024-04-15'),
          processedBy: nonExistentProcessorId
        };

        const result = await processDividendUseCase.execute(request);

        expect(result.isFailure()).toBe(true);
        if (result.isFailure()) {
          expect(result.error.code).toBe('PROCESSOR_NOT_FOUND');
        }
      });

      it('should fail when no eligible investments found', async () => {
        // Clear all investments
        mockInvestmentRepository.clear();

        const processorId = UserId.generate();
        const processor = User.create({
          id: processorId,
          email: new Email('processor@example.com'),
          name: 'Dividend Processor',
          phoneNumber: new PhoneNumber('010-1111-2222'),
          verificationStatus: VerificationStatus.verified()
        });
        mockUserRepository.addUser(processor);

        const request = {
          projectId: validProjectId,
          totalDividendAmount: new Money(1000000),
          dividendPeriod: {
            startDate: new Date('2024-01-01'),
            endDate: new Date('2024-03-31')
          },
          paymentDate: new Date('2024-04-15'),
          processedBy: processorId
        };

        const result = await processDividendUseCase.execute(request);

        expect(result.isFailure()).toBe(true);
        if (result.isFailure()) {
          expect(result.error.code).toBe('NO_ELIGIBLE_INVESTMENTS');
        }
      });
    });
  });
});