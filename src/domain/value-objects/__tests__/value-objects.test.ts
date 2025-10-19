/**
 * Value Objects Unit Tests
 */

import { Money } from '../Money';
import { Email } from '../Email';
import { PhoneNumber } from '../PhoneNumber';
import { UserId } from '../UserId';
import { InvestmentId } from '../InvestmentId';
import { ProjectId } from '../ProjectId';
import { VerificationStatus } from '../VerificationStatus';
import { InvestmentType } from '../InvestmentType';
import { InvestmentStatus } from '../InvestmentStatus';
import { ProjectStatus } from '../ProjectStatus';

describe('Value Objects', () => {
  describe('Money', () => {
    it('should create valid money object', () => {
      const money = new Money(10000);
      expect(money.value).toBe(10000);
    });

    it('should throw error for negative amount', () => {
      expect(() => new Money(-100)).toThrow('Amount cannot be negative');
    });

    it('should add money correctly', () => {
      const money1 = new Money(1000);
      const money2 = new Money(2000);
      const result = money1.add(money2);
      expect(result.value).toBe(3000);
    });

    it('should multiply money correctly', () => {
      const money = new Money(1000);
      const result = money.multiply(2.5);
      expect(result.value).toBe(2500);
    });
  });

  describe('Email', () => {
    it('should create valid email object', () => {
      const email = new Email('test@example.com');
      expect(email.value).toBe('test@example.com');
    });

    it('should throw error for invalid email', () => {
      expect(() => new Email('invalid-email')).toThrow('Invalid email format');
    });

    it('should normalize email to lowercase', () => {
      const email = new Email('TEST@EXAMPLE.COM');
      expect(email.value).toBe('test@example.com');
    });

    it('should get domain correctly', () => {
      const email = new Email('user@domain.com');
      expect(email.getDomain()).toBe('domain.com');
    });
  });

  describe('PhoneNumber', () => {
    it('should create valid Korean mobile number', () => {
      const phone = new PhoneNumber('010-1234-5678');
      expect(phone.value).toBe('+821012345678');
    });

    it('should format mobile number correctly', () => {
      const phone = new PhoneNumber('01012345678');
      expect(phone.getFormattedValue()).toBe('010-1234-5678');
    });

    it('should identify mobile numbers', () => {
      const phone = new PhoneNumber('010-1234-5678');
      expect(phone.isMobile()).toBe(true);
    });

    it('should throw error for invalid phone number', () => {
      expect(() => new PhoneNumber('123')).toThrow('Invalid Korean phone number format');
    });
  });

  describe('UserId', () => {
    it('should create valid UserId from UUID', () => {
      const uuid = '123e4567-e89b-12d3-a456-426614174000';
      const userId = new UserId(uuid);
      expect(userId.value).toBe(uuid);
    });

    it('should generate new UserId', () => {
      const userId = UserId.generate();
      expect(userId.value).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i);
    });

    it('should throw error for invalid UUID', () => {
      expect(() => new UserId('invalid-uuid')).toThrow('Invalid UserId format');
    });
  });

  describe('VerificationStatus', () => {
    it('should create verified status', () => {
      const status = VerificationStatus.verified();
      expect(status.isVerified()).toBe(true);
      expect(status.canInvest()).toBe(true);
    });

    it('should create pending status', () => {
      const status = VerificationStatus.pending();
      expect(status.isPending()).toBe(true);
      expect(status.canInvest()).toBe(false);
    });

    it('should throw error for invalid status', () => {
      expect(() => new VerificationStatus('invalid')).toThrow('Invalid verification status');
    });
  });

  describe('InvestmentType', () => {
    it('should create contribution type', () => {
      const type = InvestmentType.contribution();
      expect(type.isContribution()).toBe(true);
      expect(type.getDisplayName()).toBe('출자금');
    });

    it('should create loan type', () => {
      const type = InvestmentType.loan();
      expect(type.isLoan()).toBe(true);
      expect(type.getDisplayName()).toBe('조합원대출');
    });
  });

  describe('InvestmentStatus', () => {
    it('should create pending status', () => {
      const status = InvestmentStatus.pending();
      expect(status.isPending()).toBe(true);
      expect(status.canBeProcessed()).toBe(true);
    });

    it('should create approved status', () => {
      const status = InvestmentStatus.approved();
      expect(status.isApproved()).toBe(true);
      expect(status.isActive()).toBe(true);
    });
  });

  describe('ProjectStatus', () => {
    it('should create fundraising status', () => {
      const status = ProjectStatus.fundraising();
      expect(status.isFundraising()).toBe(true);
      expect(status.canAcceptInvestments()).toBe(true);
    });

    it('should create operational status', () => {
      const status = ProjectStatus.operational();
      expect(status.isOperational()).toBe(true);
      expect(status.canGenerateReturns()).toBe(true);
    });
  });
});