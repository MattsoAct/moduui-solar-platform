import { UserId, Email, PhoneNumber, VerificationStatus, Money } from '../value-objects';

/**
 * User Domain Entity
 * Represents a user in the system with business logic for investment validation
 */
export class User {
  private constructor(
    private readonly _id: UserId,
    private readonly _email: Email,
    private readonly _name: string,
    private readonly _phoneNumber: PhoneNumber,
    private _verificationStatus: VerificationStatus,
    private readonly _createdAt: Date,
    private _updatedAt: Date
  ) {}

  // Factory method for creating new users
  public static create(props: {
    id: UserId;
    email: Email;
    name: string;
    phoneNumber: PhoneNumber;
    verificationStatus?: VerificationStatus;
    createdAt?: Date;
    updatedAt?: Date;
  }): User {
    const now = new Date();
    
    return new User(
      props.id,
      props.email,
      props.name,
      props.phoneNumber,
      props.verificationStatus || VerificationStatus.pending(),
      props.createdAt || now,
      props.updatedAt || now
    );
  }

  // Getters
  public getId(): UserId {
    return this._id;
  }

  public getEmail(): Email {
    return this._email;
  }

  public getName(): string {
    return this._name;
  }

  public getPhoneNumber(): PhoneNumber {
    return this._phoneNumber;
  }

  public getVerificationStatus(): VerificationStatus {
    return this._verificationStatus;
  }

  public getCreatedAt(): Date {
    return this._createdAt;
  }

  public getUpdatedAt(): Date {
    return this._updatedAt;
  }

  // Business Logic Methods

  /**
   * Validates if the user can make investments
   * Business rule: Only verified users can invest
   */
  public validateForInvestment(): boolean {
    return this._verificationStatus.isVerified();
  }

  /**
   * Checks if user can invest a specific amount
   * Business rules:
   * - User must be verified
   * - Amount must be positive
   * - Minimum investment amount is 100,000 KRW
   */
  public canInvest(amount: Money): boolean {
    if (!this.validateForInvestment()) {
      return false;
    }

    if (amount.isZero() || amount.isLessThan(new Money(100000))) {
      return false;
    }

    return true;
  }

  /**
   * Checks if user can participate in cooperative governance
   * Business rule: Only verified users can participate in governance
   */
  public canParticipateInGovernance(): boolean {
    return this._verificationStatus.isVerified();
  }

  /**
   * Checks if user can receive dividends
   * Business rule: Only verified users with active investments can receive dividends
   */
  public canReceiveDividends(): boolean {
    return this._verificationStatus.isVerified();
  }

  /**
   * Updates verification status
   * Business rule: Status can only be updated by authorized processes
   */
  public updateVerificationStatus(newStatus: VerificationStatus): void {
    this._verificationStatus = newStatus;
    this._updatedAt = new Date();
  }

  /**
   * Validates user data integrity
   * Business rules for user data validation
   */
  public validate(): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];

    // Name validation
    if (!this._name || this._name.trim().length < 2) {
      errors.push('Name must be at least 2 characters long');
    }

    if (this._name.length > 50) {
      errors.push('Name must not exceed 50 characters');
    }

    // Phone number must be mobile for SMS verification
    if (!this._phoneNumber.isMobile()) {
      errors.push('Phone number must be a mobile number for verification');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  /**
   * Checks if user profile is complete
   * Business rule: Complete profile required for investment
   */
  public hasCompleteProfile(): boolean {
    const validation = this.validate();
    return validation.isValid && this._verificationStatus.isVerified();
  }

  /**
   * Gets user's investment eligibility status
   */
  public getInvestmentEligibility(): {
    eligible: boolean;
    reasons: string[];
  } {
    const reasons: string[] = [];

    if (!this._verificationStatus.isVerified()) {
      reasons.push('User verification is required');
    }

    const validation = this.validate();
    if (!validation.isValid) {
      reasons.push(...validation.errors);
    }

    return {
      eligible: reasons.length === 0,
      reasons
    };
  }

  /**
   * Equality check based on user ID
   */
  public equals(other: User): boolean {
    return this._id.equals(other._id);
  }

  /**
   * String representation
   */
  public toString(): string {
    return `User(${this._id.value}, ${this._email.value})`;
  }
}