/**
 * Investment Entity Unit Tests
 * Tests business logic and validation rules for Investment domain entity
 */

import { Investment } from '../Investment';
import { InvestmentId, UserId, ProjectId, Money, InvestmentType, InvestmentStatus } from '../../value-objects';

describe('Investment Entity', () => {
  let validInvestmentId: InvestmentId;
  let validUserId: UserId;
  let validProjectId: ProjectId;
  let validAmount: Money;
  let contributionType: InvestmentType;
  let loanType: InvestmentType;
  let pendingStatus: InvestmentStatus;
  let approvedStatus: InvestmentStatus;
  let completedStatus: InvestmentStatus;

  beforeEach(() => {
    validInvestmentId = InvestmentId.generate();
    validUserId = UserId.generate();
    validProjectId = ProjectId.generate();
    validAmount = new Money(500000); // 500,000 KRW
    contributionType = InvestmentType.contribution();
    loanType = InvestmentType.loan();
    pendingStatus = InvestmentStatus.pending();
    approvedStatus = InvestmentStatus.approved();
    completedStatus = InvestmentStatus.completed();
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

    it('should set creation and update timestamps', () => {
      const beforeCreation = new Date();
      const investment = Investment.create({
        id: validInvestmentId,
        userId: validUserId,
        projectId: validProjectId,
        amount: validAmount,
        type: contributionType
      });
      const afterCreation = new Date();

      expect(investment.getCreatedAt()).toBeInstanceOf(Date);
      expect(investment.getUpdatedAt()).toBeInstanceOf(Date);
      expect(investment.getCreatedAt().getTime()).toBeGreaterThanOrEqual(beforeCreation.getTime());
      expect(investment.getCreatedAt().getTime()).toBeLessThanOrEqual(afterCreation.getTime());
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

  describe('Annual Dividend Calculation', () => {
    it('should calculate annual dividend for eligible investment', () => {
      const investment = Investment.create({
        id: validInvestmentId,
        userId: validUserId,
        projectId: validProjectId,
        amount: new Money(1000000), // 1,000,000 KRW
        type: contributionType,
        status: approvedStatus
      });

      const dividend = investment.calculateAnnualDividend(0.06); // 6% project return
      expect(dividend.value).toBe(60000); // 1,000,000 * 0.06
    });

    it('should return zero dividend for ineligible investment', () => {
      const investment = Investment.create({
        id: validInvestmentId,
        userId: validUserId,
        projectId: validProjectId,
        amount: validAmount,
        type: contributionType,
        status: pendingStatus // Not eligible
      });

      const dividend = investment.calculateAnnualDividend(0.06);
      expect(dividend.value).toBe(0);
    });

    it('should throw error for negative project return rate', () => {
      const investment = Investment.create({
        id: validInvestmentId,
        userId: validUserId,
        projectId: validProjectId,
        amount: validAmount,
        type: contributionType,
        status: approvedStatus
      });

      expect(() => investment.calculateAnnualDividend(-0.01)).toThrow('Project return rate cannot be negative');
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

    it('should complete approved investment', () => {
      const investment = Investment.create({
        id: validInvestmentId,
        userId: validUserId,
        projectId: validProjectId,
        amount: validAmount,
        type: contributionType,
        status: approvedStatus
      });

      investment.complete();

      expect(investment.getStatus().isCompleted()).toBe(true);
      expect(investment.getCompletedAt()).toBeInstanceOf(Date);
    });

    it('should throw error when approving non-pending investment', () => {
      const investment = Investment.create({
        id: validInvestmentId,
        userId: validUserId,
        projectId: validProjectId,
        amount: validAmount,
        type: contributionType,
        status: approvedStatus
      });

      expect(() => investment.approve()).toThrow('Investment cannot be approved in current status');
    });

    it('should throw error when completing non-approved investment', () => {
      const investment = Investment.create({
        id: validInvestmentId,
        userId: validUserId,
        projectId: validProjectId,
        amount: validAmount,
        type: contributionType,
        status: pendingStatus
      });

      expect(() => investment.complete()).toThrow('Investment must be approved before completion');
    });
  });

  describe('Cancellation Logic', () => {
    it('should allow cancellation of pending investment', () => {
      const investment = Investment.create({
        id: validInvestmentId,
        userId: validUserId,
        projectId: validProjectId,
        amount: validAmount,
        type: contributionType,
        status: pendingStatus
      });

      expect(investment.canBeCancelled()).toBe(true);
      investment.cancel();
      expect(investment.getStatus().isCancelled()).toBe(true);
    });

    it('should allow cancellation of approved investment', () => {
      const investment = Investment.create({
        id: validInvestmentId,
        userId: validUserId,
        projectId: validProjectId,
        amount: validAmount,
        type: contributionType,
        status: approvedStatus
      });

      expect(investment.canBeCancelled()).toBe(true);
      investment.cancel();
      expect(investment.getStatus().isCancelled()).toBe(true);
    });

    it('should not allow cancellation of completed investment', () => {
      const investment = Investment.create({
        id: validInvestmentId,
        userId: validUserId,
        projectId: validProjectId,
        amount: validAmount,
        type: contributionType,
        status: completedStatus
      });

      expect(investment.canBeCancelled()).toBe(false);
      expect(() => investment.cancel()).toThrow('Investment cannot be cancelled in current status');
    });
  });

  describe('Dividend Eligibility', () => {
    it('should be eligible for dividends when approved', () => {
      const investment = Investment.create({
        id: validInvestmentId,
        userId: validUserId,
        projectId: validProjectId,
        amount: validAmount,
        type: contributionType,
        status: approvedStatus
      });

      expect(investment.isEligibleForDividends()).toBe(true);
    });

    it('should be eligible for dividends when completed', () => {
      const investment = Investment.create({
        id: validInvestmentId,
        userId: validUserId,
        projectId: validProjectId,
        amount: validAmount,
        type: contributionType,
        status: completedStatus
      });

      expect(investment.isEligibleForDividends()).toBe(true);
    });

    it('should not be eligible for dividends when pending', () => {
      const investment = Investment.create({
        id: validInvestmentId,
        userId: validUserId,
        projectId: validProjectId,
        amount: validAmount,
        type: contributionType,
        status: pendingStatus
      });

      expect(investment.isEligibleForDividends()).toBe(false);
    });
  });

  describe('Duration Calculation', () => {
    it('should calculate duration from creation to completion', () => {
      const createdAt = new Date('2024-01-01');
      const completedAt = new Date('2024-01-11'); // 10 days later

      const investment = Investment.create({
        id: validInvestmentId,
        userId: validUserId,
        projectId: validProjectId,
        amount: validAmount,
        type: contributionType,
        status: completedStatus,
        createdAt,
        completedAt
      });

      expect(investment.getDurationInDays()).toBe(10);
    });

    it('should calculate duration from approval to completion', () => {
      const createdAt = new Date('2024-01-01');
      const approvedAt = new Date('2024-01-05');
      const completedAt = new Date('2024-01-15'); // 10 days from approval

      const investment = Investment.create({
        id: validInvestmentId,
        userId: validUserId,
        projectId: validProjectId,
        amount: validAmount,
        type: contributionType,
        status: completedStatus,
        createdAt,
        approvedAt,
        completedAt
      });

      expect(investment.getDurationInDays()).toBe(10);
    });
  });

  describe('Data Validation', () => {
    it('should validate correct investment data', () => {
      const investment = Investment.create({
        id: validInvestmentId,
        userId: validUserId,
        projectId: validProjectId,
        amount: validAmount,
        type: contributionType,
        status: pendingStatus
      });

      const validation = investment.validate();
      expect(validation.isValid).toBe(true);
      expect(validation.errors).toHaveLength(0);
    });

    it('should reject zero amount', () => {
      const investment = Investment.create({
        id: validInvestmentId,
        userId: validUserId,
        projectId: validProjectId,
        amount: Money.zero(),
        type: contributionType,
        status: pendingStatus
      });

      const validation = investment.validate();
      expect(validation.isValid).toBe(false);
      expect(validation.errors).toContain('Investment amount must be greater than zero');
    });

    it('should reject amount below minimum', () => {
      const investment = Investment.create({
        id: validInvestmentId,
        userId: validUserId,
        projectId: validProjectId,
        amount: new Money(50000), // Below 100,000 minimum
        type: contributionType,
        status: pendingStatus
      });

      const validation = investment.validate();
      expect(validation.isValid).toBe(false);
      expect(validation.errors).toContain('Minimum investment amount is 100,000 KRW');
    });

    it('should require approval date for approved investment', () => {
      const investment = Investment.create({
        id: validInvestmentId,
        userId: validUserId,
        projectId: validProjectId,
        amount: validAmount,
        type: contributionType,
        status: approvedStatus
        // Missing approvedAt
      });

      const validation = investment.validate();
      expect(validation.isValid).toBe(false);
      expect(validation.errors).toContain('Approved investment must have approval date');
    });

    it('should require completion date for completed investment', () => {
      const investment = Investment.create({
        id: validInvestmentId,
        userId: validUserId,
        projectId: validProjectId,
        amount: validAmount,
        type: contributionType,
        status: completedStatus
        // Missing completedAt
      });

      const validation = investment.validate();
      expect(validation.isValid).toBe(false);
      expect(validation.errors).toContain('Completed investment must have completion date');
    });
  });

  describe('Summary and Reporting', () => {
    it('should provide investment summary', () => {
      const investment = Investment.create({
        id: validInvestmentId,
        userId: validUserId,
        projectId: validProjectId,
        amount: validAmount,
        type: contributionType,
        status: pendingStatus
      });

      const summary = investment.getSummary();
      expect(summary.id).toBe(validInvestmentId.value);
      expect(summary.userId).toBe(validUserId.value);
      expect(summary.projectId).toBe(validProjectId.value);
      expect(summary.amount).toBe(validAmount.value);
      expect(summary.type).toBe(contributionType.value);
      expect(summary.status).toBe(pendingStatus.value);
      expect(summary.createdAt).toBeInstanceOf(Date);
      expect(summary.durationInDays).toBeGreaterThanOrEqual(0);
    });
  });

  describe('Equality and String Representation', () => {
    it('should be equal when IDs match', () => {
      const investment1 = Investment.create({
        id: validInvestmentId,
        userId: validUserId,
        projectId: validProjectId,
        amount: validAmount,
        type: contributionType
      });

      const investment2 = Investment.create({
        id: validInvestmentId,
        userId: UserId.generate(), // Different user
        projectId: validProjectId,
        amount: new Money(1000000), // Different amount
        type: loanType // Different type
      });

      expect(investment1.equals(investment2)).toBe(true);
    });

    it('should not be equal when IDs differ', () => {
      const investment1 = Investment.create({
        id: validInvestmentId,
        userId: validUserId,
        projectId: validProjectId,
        amount: validAmount,
        type: contributionType
      });

      const investment2 = Investment.create({
        id: InvestmentId.generate(),
        userId: validUserId,
        projectId: validProjectId,
        amount: validAmount,
        type: contributionType
      });

      expect(investment1.equals(investment2)).toBe(false);
    });

    it('should have meaningful string representation', () => {
      const investment = Investment.create({
        id: validInvestmentId,
        userId: validUserId,
        projectId: validProjectId,
        amount: validAmount,
        type: contributionType,
        status: pendingStatus
      });

      const stringRep = investment.toString();
      expect(stringRep).toContain(validInvestmentId.value);
      expect(stringRep).toContain(validAmount.toString());
      expect(stringRep).toContain(pendingStatus.value);
    });
  });
});