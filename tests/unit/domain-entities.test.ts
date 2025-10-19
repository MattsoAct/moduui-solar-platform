/**
 * Domain Entities Unit Tests
 * Tests business logic and validation rules for domain entities
 */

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

describe('Domain Entities', () => {
  describe('User Entity', () => {
    let validUserId: UserId;
    let validEmail: Email;
    let validPhoneNumber: PhoneNumber;
    let verifiedStatus: VerificationStatus;
    let pendingStatus: VerificationStatus;

    beforeEach(() => {
      validUserId = UserId.generate();
      validEmail = new Email('test@example.com');
      validPhoneNumber = new PhoneNumber('010-1234-5678');
      verifiedStatus = VerificationStatus.verified();
      pendingStatus = VerificationStatus.pending();
    });

    describe('Factory Method', () => {
      it('should create user with all required properties', () => {
        const user = User.create({
          id: validUserId,
          email: validEmail,
          name: 'Test User',
          phoneNumber: validPhoneNumber,
          verificationStatus: verifiedStatus
        });

        expect(user.getId()).toBe(validUserId);
        expect(user.getEmail()).toBe(validEmail);
        expect(user.getName()).toBe('Test User');
        expect(user.getPhoneNumber()).toBe(validPhoneNumber);
        expect(user.getVerificationStatus()).toBe(verifiedStatus);
      });

      it('should create user with default verification status as pending', () => {
        const user = User.create({
          id: validUserId,
          email: validEmail,
          name: 'Test User',
          phoneNumber: validPhoneNumber
        });

        expect(user.getVerificationStatus().isPending()).toBe(true);
      });
    });

    describe('Investment Validation', () => {
      it('should allow investment for verified users', () => {
        const user = User.create({
          id: validUserId,
          email: validEmail,
          name: 'Test User',
          phoneNumber: validPhoneNumber,
          verificationStatus: verifiedStatus
        });

        expect(user.validateForInvestment()).toBe(true);
      });

      it('should not allow investment for unverified users', () => {
        const user = User.create({
          id: validUserId,
          email: validEmail,
          name: 'Test User',
          phoneNumber: validPhoneNumber,
          verificationStatus: pendingStatus
        });

        expect(user.validateForInvestment()).toBe(false);
      });

      it('should allow investment with valid amount for verified users', () => {
        const user = User.create({
          id: validUserId,
          email: validEmail,
          name: 'Test User',
          phoneNumber: validPhoneNumber,
          verificationStatus: verifiedStatus
        });

        const validAmount = new Money(500000); // 500,000 KRW
        expect(user.canInvest(validAmount)).toBe(true);
      });

      it('should not allow investment below minimum amount', () => {
        const user = User.create({
          id: validUserId,
          email: validEmail,
          name: 'Test User',
          phoneNumber: validPhoneNumber,
          verificationStatus: verifiedStatus
        });

        const belowMinimum = new Money(50000); // 50,000 KRW (below 100,000 minimum)
        expect(user.canInvest(belowMinimum)).toBe(false);
      });

      it('should not allow zero amount investment', () => {
        const user = User.create({
          id: validUserId,
          email: validEmail,
          name: 'Test User',
          phoneNumber: validPhoneNumber,
          verificationStatus: verifiedStatus
        });

        const zeroAmount = Money.zero();
        expect(user.canInvest(zeroAmount)).toBe(false);
      });
    });

    describe('Data Validation', () => {
      it('should validate correct user data', () => {
        const user = User.create({
          id: validUserId,
          email: validEmail,
          name: 'Valid Name',
          phoneNumber: validPhoneNumber,
          verificationStatus: verifiedStatus
        });

        const validation = user.validate();
        expect(validation.isValid).toBe(true);
        expect(validation.errors).toHaveLength(0);
      });

      it('should reject name that is too short', () => {
        const user = User.create({
          id: validUserId,
          email: validEmail,
          name: 'A', // Too short
          phoneNumber: validPhoneNumber,
          verificationStatus: verifiedStatus
        });

        const validation = user.validate();
        expect(validation.isValid).toBe(false);
        expect(validation.errors).toContain('Name must be at least 2 characters long');
      });

      it('should reject name that is too long', () => {
        const longName = 'A'.repeat(51); // Too long
        const user = User.create({
          id: validUserId,
          email: validEmail,
          name: longName,
          phoneNumber: validPhoneNumber,
          verificationStatus: verifiedStatus
        });

        const validation = user.validate();
        expect(validation.isValid).toBe(false);
        expect(validation.errors).toContain('Name must not exceed 50 characters');
      });
    });
  });

  describe('Investment Entity', () => {
    let validInvestmentId: InvestmentId;
    let validUserId: UserId;
    let validProjectId: ProjectId;
    let validAmount: Money;
    let contributionType: InvestmentType;
    let loanType: InvestmentType;
    let pendingStatus: InvestmentStatus;
    let approvedStatus: InvestmentStatus;

    beforeEach(() => {
      validInvestmentId = InvestmentId.generate();
      validUserId = UserId.generate();
      validProjectId = ProjectId.generate();
      validAmount = new Money(500000); // 500,000 KRW
      contributionType = InvestmentType.contribution();
      loanType = InvestmentType.loan();
      pendingStatus = InvestmentStatus.pending();
      approvedStatus = InvestmentStatus.approved();
    });

    describe('Factory Method', () => {
      it('should create investment with all required properties', () => {
        const investment = Investment.create({
          id: validInvestmentId,
          userId: validUserId,
          projectId: validProjectId,
          amount: validAmount,
          type: contributionType,
          status: pendingStatus
        });

        expect(investment.getId()).toBe(validInvestmentId);
        expect(investment.getUserId()).toBe(validUserId);
        expect(investment.getProjectId()).toBe(validProjectId);
        expect(investment.getAmount()).toBe(validAmount);
        expect(investment.getType()).toBe(contributionType);
        expect(investment.getStatus()).toBe(pendingStatus);
      });

      it('should create investment with default pending status', () => {
        const investment = Investment.create({
          id: validInvestmentId,
          userId: validUserId,
          projectId: validProjectId,
          amount: validAmount,
          type: contributionType
        });

        expect(investment.getStatus().isPending()).toBe(true);
      });
    });

    describe('Expected Return Calculation', () => {
      it('should calculate expected return for contribution type', () => {
        const investment = Investment.create({
          id: validInvestmentId,
          userId: validUserId,
          projectId: validProjectId,
          amount: new Money(1000000), // 1,000,000 KRW
          type: contributionType
        });

        const expectedReturn = investment.calculateExpectedReturn(0.04, 2); // 4% for 2 years
        expect(expectedReturn.value).toBe(80000); // 1,000,000 * 0.04 * 2
      });

      it('should calculate expected return for loan type', () => {
        const investment = Investment.create({
          id: validInvestmentId,
          userId: validUserId,
          projectId: validProjectId,
          amount: new Money(1000000), // 1,000,000 KRW
          type: loanType
        });

        const expectedReturn = investment.calculateExpectedReturn(0.05, 3); // 5% for 3 years
        expect(expectedReturn.value).toBe(150000); // 1,000,000 * 0.05 * 3
      });

      it('should throw error for invalid return rate', () => {
        const investment = Investment.create({
          id: validInvestmentId,
          userId: validUserId,
          projectId: validProjectId,
          amount: validAmount,
          type: contributionType
        });

        expect(() => investment.calculateExpectedReturn(-0.01, 1)).toThrow('Return rate and period must be positive');
        expect(() => investment.calculateExpectedReturn(0.01, -1)).toThrow('Return rate and period must be positive');
      });

      it('should validate contribution return rate range', () => {
        const investment = Investment.create({
          id: validInvestmentId,
          userId: validUserId,
          projectId: validProjectId,
          amount: validAmount,
          type: contributionType
        });

        expect(() => investment.calculateExpectedReturn(0.02, 1)).toThrow('Contribution return rate must be between 3% and 5%');
        expect(() => investment.calculateExpectedReturn(0.06, 1)).toThrow('Contribution return rate must be between 3% and 5%');
      });

      it('should validate loan return rate range', () => {
        const investment = Investment.create({
          id: validInvestmentId,
          userId: validUserId,
          projectId: validProjectId,
          amount: validAmount,
          type: loanType
        });

        expect(() => investment.calculateExpectedReturn(0.03, 1)).toThrow('Loan return rate must be between 4% and 6%');
        expect(() => investment.calculateExpectedReturn(0.07, 1)).toThrow('Loan return rate must be between 4% and 6%');
      });
    });

    describe('Status Management', () => {
      it('should allow processing of pending investment', () => {
        const investment = Investment.create({
          id: validInvestmentId,
          userId: validUserId,
          projectId: validProjectId,
          amount: validAmount,
          type: contributionType,
          status: pendingStatus
        });

        expect(investment.canBeProcessed()).toBe(true);
      });

      it('should not allow processing of non-pending investment', () => {
        const investment = Investment.create({
          id: validInvestmentId,
          userId: validUserId,
          projectId: validProjectId,
          amount: validAmount,
          type: contributionType,
          status: approvedStatus
        });

        expect(investment.canBeProcessed()).toBe(false);
      });

      it('should approve pending investment', () => {
        const investment = Investment.create({
          id: validInvestmentId,
          userId: validUserId,
          projectId: validProjectId,
          amount: validAmount,
          type: contributionType,
          status: pendingStatus
        });

        investment.approve();

        expect(investment.getStatus().isApproved()).toBe(true);
        expect(investment.getApprovedAt()).toBeInstanceOf(Date);
      });

      it('should reject pending investment', () => {
        const investment = Investment.create({
          id: validInvestmentId,
          userId: validUserId,
          projectId: validProjectId,
          amount: validAmount,
          type: contributionType,
          status: pendingStatus
        });

        investment.reject();

        expect(investment.getStatus().isRejected()).toBe(true);
      });
    });
  });

  describe('Project Entity', () => {
    let validProjectId: ProjectId;
    let targetAmount: Money;
    let planningStatus: ProjectStatus;
    let fundraisingStatus: ProjectStatus;
    let constructionStatus: ProjectStatus;
    let operationalStatus: ProjectStatus;

    beforeEach(() => {
      validProjectId = ProjectId.generate();
      targetAmount = new Money(10000000); // 10,000,000 KRW
      planningStatus = ProjectStatus.planning();
      fundraisingStatus = ProjectStatus.fundraising();
      constructionStatus = ProjectStatus.construction();
      operationalStatus = ProjectStatus.operational();
    });

    describe('Factory Method', () => {
      it('should create project with all required properties', () => {
        const startDate = new Date('2024-01-01');
        const endDate = new Date('2024-12-31');

        const project = Project.create({
          id: validProjectId,
          name: 'Solar Farm Project',
          description: 'A large solar energy project',
          location: 'Seoul, South Korea',
          capacity: 1000, // 1000 kW
          targetAmount,
          expectedReturnRate: 0.06,
          startDate,
          endDate
        });

        expect(project.getId()).toBe(validProjectId);
        expect(project.getName()).toBe('Solar Farm Project');
        expect(project.getDescription()).toBe('A large solar energy project');
        expect(project.getLocation()).toBe('Seoul, South Korea');
        expect(project.getCapacity()).toBe(1000);
        expect(project.getTargetAmount()).toBe(targetAmount);
        expect(project.getExpectedReturnRate()).toBe(0.06);
        expect(project.getStartDate()).toBe(startDate);
        expect(project.getEndDate()).toBe(endDate);
      });

      it('should create project with default values', () => {
        const startDate = new Date('2024-01-01');
        const endDate = new Date('2024-12-31');

        const project = Project.create({
          id: validProjectId,
          name: 'Solar Farm Project',
          description: 'A large solar energy project',
          location: 'Seoul, South Korea',
          capacity: 1000,
          targetAmount,
          expectedReturnRate: 0.06,
          startDate,
          endDate
        });

        expect(project.getCurrentAmount().isZero()).toBe(true);
        expect(project.getStatus().isPlanning()).toBe(true);
      });
    });

    describe('Investment Acceptance', () => {
      it('should accept investments when in fundraising status', () => {
        const project = Project.create({
          id: validProjectId,
          name: 'Solar Farm Project',
          description: 'A large solar energy project',
          location: 'Seoul, South Korea',
          capacity: 1000,
          targetAmount,
          status: fundraisingStatus,
          expectedReturnRate: 0.06,
          startDate: new Date('2024-01-01'),
          endDate: new Date('2024-12-31')
        });

        expect(project.canAcceptInvestments()).toBe(true);
      });

      it('should not accept investments when in planning status', () => {
        const project = Project.create({
          id: validProjectId,
          name: 'Solar Farm Project',
          description: 'A large solar energy project',
          location: 'Seoul, South Korea',
          capacity: 1000,
          targetAmount,
          status: planningStatus,
          expectedReturnRate: 0.06,
          startDate: new Date('2024-01-01'),
          endDate: new Date('2024-12-31')
        });

        expect(project.canAcceptInvestments()).toBe(false);
      });

      it('should not accept investments when fully funded', () => {
        const project = Project.create({
          id: validProjectId,
          name: 'Solar Farm Project',
          description: 'A large solar energy project',
          location: 'Seoul, South Korea',
          capacity: 1000,
          targetAmount,
          currentAmount: targetAmount, // Fully funded
          status: fundraisingStatus,
          expectedReturnRate: 0.06,
          startDate: new Date('2024-01-01'),
          endDate: new Date('2024-12-31')
        });

        expect(project.canAcceptInvestments()).toBe(false);
      });
    });

    describe('Funding Progress', () => {
      it('should calculate funding progress correctly', () => {
        const currentAmount = new Money(3000000); // 30% of 10,000,000

        const project = Project.create({
          id: validProjectId,
          name: 'Solar Farm Project',
          description: 'A large solar energy project',
          location: 'Seoul, South Korea',
          capacity: 1000,
          targetAmount,
          currentAmount,
          status: fundraisingStatus,
          expectedReturnRate: 0.06,
          startDate: new Date('2024-01-01'),
          endDate: new Date('2024-12-31')
        });

        expect(project.getFundingProgress()).toBe(30);
      });

      it('should return 100% when fully funded', () => {
        const project = Project.create({
          id: validProjectId,
          name: 'Solar Farm Project',
          description: 'A large solar energy project',
          location: 'Seoul, South Korea',
          capacity: 1000,
          targetAmount,
          currentAmount: targetAmount,
          status: fundraisingStatus,
          expectedReturnRate: 0.06,
          startDate: new Date('2024-01-01'),
          endDate: new Date('2024-12-31')
        });

        expect(project.getFundingProgress()).toBe(100);
      });

      it('should calculate remaining amount correctly', () => {
        const currentAmount = new Money(3000000);

        const project = Project.create({
          id: validProjectId,
          name: 'Solar Farm Project',
          description: 'A large solar energy project',
          location: 'Seoul, South Korea',
          capacity: 1000,
          targetAmount,
          currentAmount,
          status: fundraisingStatus,
          expectedReturnRate: 0.06,
          startDate: new Date('2024-01-01'),
          endDate: new Date('2024-12-31')
        });

        const remaining = project.getRemainingAmount();
        expect(remaining.value).toBe(7000000); // 10,000,000 - 3,000,000
      });
    });

    describe('Status Transitions', () => {
      it('should start fundraising from planning status', () => {
        const project = Project.create({
          id: validProjectId,
          name: 'Solar Farm Project',
          description: 'A large solar energy project',
          location: 'Seoul, South Korea',
          capacity: 1000,
          targetAmount,
          status: planningStatus,
          expectedReturnRate: 0.06,
          startDate: new Date('2024-01-01'),
          endDate: new Date('2024-12-31')
        });

        project.startFundraising();

        expect(project.getStatus().isFundraising()).toBe(true);
      });

      it('should throw error when starting fundraising from non-planning status', () => {
        const project = Project.create({
          id: validProjectId,
          name: 'Solar Farm Project',
          description: 'A large solar energy project',
          location: 'Seoul, South Korea',
          capacity: 1000,
          targetAmount,
          status: fundraisingStatus,
          expectedReturnRate: 0.06,
          startDate: new Date('2024-01-01'),
          endDate: new Date('2024-12-31')
        });

        expect(() => project.startFundraising()).toThrow('Project must be in planning status to start fundraising');
      });

      it('should move to construction when fully funded', () => {
        const project = Project.create({
          id: validProjectId,
          name: 'Solar Farm Project',
          description: 'A large solar energy project',
          location: 'Seoul, South Korea',
          capacity: 1000,
          targetAmount,
          currentAmount: targetAmount,
          status: fundraisingStatus,
          expectedReturnRate: 0.06,
          startDate: new Date('2024-01-01'),
          endDate: new Date('2024-12-31')
        });

        project.moveToConstruction();

        expect(project.getStatus().isConstruction()).toBe(true);
      });

      it('should start operation from construction status', () => {
        const project = Project.create({
          id: validProjectId,
          name: 'Solar Farm Project',
          description: 'A large solar energy project',
          location: 'Seoul, South Korea',
          capacity: 1000,
          targetAmount,
          status: constructionStatus,
          expectedReturnRate: 0.06,
          startDate: new Date('2024-01-01'),
          endDate: new Date('2024-12-31')
        });

        project.startOperation();

        expect(project.getStatus().isOperational()).toBe(true);
      });
    });

    describe('Energy Generation Calculations', () => {
      it('should calculate expected annual energy generation', () => {
        const project = Project.create({
          id: validProjectId,
          name: 'Solar Farm Project',
          description: 'A large solar energy project',
          location: 'Seoul, South Korea',
          capacity: 1000, // 1000 kW
          targetAmount,
          expectedReturnRate: 0.06,
          startDate: new Date('2024-01-01'),
          endDate: new Date('2024-12-31')
        });

        const expectedGeneration = project.calculateExpectedAnnualGeneration();
        // 1000 kW * 4.5 hours/day * 365 days = 1,642,500 kWh
        expect(expectedGeneration).toBe(1642500);
      });

      it('should calculate expected annual revenue', () => {
        const project = Project.create({
          id: validProjectId,
          name: 'Solar Farm Project',
          description: 'A large solar energy project',
          location: 'Seoul, South Korea',
          capacity: 1000, // 1000 kW
          targetAmount,
          expectedReturnRate: 0.06,
          startDate: new Date('2024-01-01'),
          endDate: new Date('2024-12-31')
        });

        const smpPerKwh = 100; // 100 KRW per kWh
        const expectedRevenue = project.calculateExpectedAnnualRevenue(smpPerKwh);
        // 1,642,500 kWh * 100 KRW/kWh = 164,250,000 KRW
        expect(expectedRevenue.value).toBe(164250000);
      });
    });
  });
});