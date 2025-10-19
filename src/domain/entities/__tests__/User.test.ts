/**
 * User Entity Unit Tests
 * Tests business logic and validation rules for User domain entity
 */

import { User } from '../User';
import { UserId, Email, PhoneNumber, VerificationStatus, Money } from '../../value-objects';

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

    it('should set creation and update timestamps', () => {
      const beforeCreation = new Date();
      const user = User.create({
        id: validUserId,
        email: validEmail,
        name: 'Test User',
        phoneNumber: validPhoneNumber
      });
      const afterCreation = new Date();

      expect(user.getCreatedAt()).toBeInstanceOf(Date);
      expect(user.getUpdatedAt()).toBeInstanceOf(Date);
      expect(user.getCreatedAt().getTime()).toBeGreaterThanOrEqual(beforeCreation.getTime());
      expect(user.getCreatedAt().getTime()).toBeLessThanOrEqual(afterCreation.getTime());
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

    it('should not allow investment for unverified users regardless of amount', () => {
      const user = User.create({
        id: validUserId,
        email: validEmail,
        name: 'Test User',
        phoneNumber: validPhoneNumber,
        verificationStatus: pendingStatus
      });

      const validAmount = new Money(500000);
      expect(user.canInvest(validAmount)).toBe(false);
    });
  });

  describe('Governance Participation', () => {
    it('should allow governance participation for verified users', () => {
      const user = User.create({
        id: validUserId,
        email: validEmail,
        name: 'Test User',
        phoneNumber: validPhoneNumber,
        verificationStatus: verifiedStatus
      });

      expect(user.canParticipateInGovernance()).toBe(true);
    });

    it('should not allow governance participation for unverified users', () => {
      const user = User.create({
        id: validUserId,
        email: validEmail,
        name: 'Test User',
        phoneNumber: validPhoneNumber,
        verificationStatus: pendingStatus
      });

      expect(user.canParticipateInGovernance()).toBe(false);
    });
  });

  describe('Dividend Eligibility', () => {
    it('should allow dividend receipt for verified users', () => {
      const user = User.create({
        id: validUserId,
        email: validEmail,
        name: 'Test User',
        phoneNumber: validPhoneNumber,
        verificationStatus: verifiedStatus
      });

      expect(user.canReceiveDividends()).toBe(true);
    });

    it('should not allow dividend receipt for unverified users', () => {
      const user = User.create({
        id: validUserId,
        email: validEmail,
        name: 'Test User',
        phoneNumber: validPhoneNumber,
        verificationStatus: pendingStatus
      });

      expect(user.canReceiveDividends()).toBe(false);
    });
  });

  describe('Verification Status Update', () => {
    it('should update verification status and timestamp', () => {
      const user = User.create({
        id: validUserId,
        email: validEmail,
        name: 'Test User',
        phoneNumber: validPhoneNumber,
        verificationStatus: pendingStatus
      });

      const originalUpdatedAt = user.getUpdatedAt();
      
      // Wait a bit to ensure timestamp difference
      setTimeout(() => {
        user.updateVerificationStatus(verifiedStatus);
        
        expect(user.getVerificationStatus()).toBe(verifiedStatus);
        expect(user.getUpdatedAt().getTime()).toBeGreaterThan(originalUpdatedAt.getTime());
      }, 10);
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

    it('should reject landline phone numbers', () => {
      const landlinePhone = new PhoneNumber('02-1234-5678');
      const user = User.create({
        id: validUserId,
        email: validEmail,
        name: 'Test User',
        phoneNumber: landlinePhone,
        verificationStatus: verifiedStatus
      });

      const validation = user.validate();
      expect(validation.isValid).toBe(false);
      expect(validation.errors).toContain('Phone number must be a mobile number for verification');
    });

    it('should handle empty name', () => {
      const user = User.create({
        id: validUserId,
        email: validEmail,
        name: '',
        phoneNumber: validPhoneNumber,
        verificationStatus: verifiedStatus
      });

      const validation = user.validate();
      expect(validation.isValid).toBe(false);
      expect(validation.errors).toContain('Name must be at least 2 characters long');
    });
  });

  describe('Profile Completeness', () => {
    it('should have complete profile when verified and valid', () => {
      const user = User.create({
        id: validUserId,
        email: validEmail,
        name: 'Test User',
        phoneNumber: validPhoneNumber,
        verificationStatus: verifiedStatus
      });

      expect(user.hasCompleteProfile()).toBe(true);
    });

    it('should not have complete profile when unverified', () => {
      const user = User.create({
        id: validUserId,
        email: validEmail,
        name: 'Test User',
        phoneNumber: validPhoneNumber,
        verificationStatus: pendingStatus
      });

      expect(user.hasCompleteProfile()).toBe(false);
    });

    it('should not have complete profile with invalid data', () => {
      const user = User.create({
        id: validUserId,
        email: validEmail,
        name: 'A', // Invalid name
        phoneNumber: validPhoneNumber,
        verificationStatus: verifiedStatus
      });

      expect(user.hasCompleteProfile()).toBe(false);
    });
  });

  describe('Investment Eligibility', () => {
    it('should be eligible when verified and valid', () => {
      const user = User.create({
        id: validUserId,
        email: validEmail,
        name: 'Test User',
        phoneNumber: validPhoneNumber,
        verificationStatus: verifiedStatus
      });

      const eligibility = user.getInvestmentEligibility();
      expect(eligibility.eligible).toBe(true);
      expect(eligibility.reasons).toHaveLength(0);
    });

    it('should not be eligible when unverified', () => {
      const user = User.create({
        id: validUserId,
        email: validEmail,
        name: 'Test User',
        phoneNumber: validPhoneNumber,
        verificationStatus: pendingStatus
      });

      const eligibility = user.getInvestmentEligibility();
      expect(eligibility.eligible).toBe(false);
      expect(eligibility.reasons).toContain('User verification is required');
    });

    it('should not be eligible with validation errors', () => {
      const user = User.create({
        id: validUserId,
        email: validEmail,
        name: 'A', // Invalid name
        phoneNumber: validPhoneNumber,
        verificationStatus: verifiedStatus
      });

      const eligibility = user.getInvestmentEligibility();
      expect(eligibility.eligible).toBe(false);
      expect(eligibility.reasons).toContain('Name must be at least 2 characters long');
    });
  });

  describe('Equality and String Representation', () => {
    it('should be equal when IDs match', () => {
      const user1 = User.create({
        id: validUserId,
        email: validEmail,
        name: 'User 1',
        phoneNumber: validPhoneNumber
      });

      const user2 = User.create({
        id: validUserId,
        email: new Email('different@example.com'),
        name: 'User 2',
        phoneNumber: validPhoneNumber
      });

      expect(user1.equals(user2)).toBe(true);
    });

    it('should not be equal when IDs differ', () => {
      const user1 = User.create({
        id: validUserId,
        email: validEmail,
        name: 'User 1',
        phoneNumber: validPhoneNumber
      });

      const user2 = User.create({
        id: UserId.generate(),
        email: validEmail,
        name: 'User 1',
        phoneNumber: validPhoneNumber
      });

      expect(user1.equals(user2)).toBe(false);
    });

    it('should have meaningful string representation', () => {
      const user = User.create({
        id: validUserId,
        email: validEmail,
        name: 'Test User',
        phoneNumber: validPhoneNumber
      });

      const stringRep = user.toString();
      expect(stringRep).toContain(validUserId.value);
      expect(stringRep).toContain(validEmail.value);
    });
  });
});