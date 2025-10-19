import { InvestmentId, UserId, ProjectId, Money, InvestmentType, InvestmentStatus } from '../value-objects';

/**
 * Investment Domain Entity
 * Represents an investment with business logic for status management and return calculations
 */
export class Investment {
  private constructor(
    private readonly _id: InvestmentId,
    private readonly _userId: UserId,
    private readonly _projectId: ProjectId,
    private readonly _amount: Money,
    private readonly _type: InvestmentType,
    private _status: InvestmentStatus,
    private readonly _createdAt: Date,
    private _updatedAt: Date,
    private _approvedAt?: Date,
    private _completedAt?: Date
  ) {}

  // Factory method for creating new investments
  public static create(props: {
    id: InvestmentId;
    userId: UserId;
    projectId: ProjectId;
    amount: Money;
    type: InvestmentType;
    status?: InvestmentStatus;
    createdAt?: Date;
    updatedAt?: Date;
    approvedAt?: Date;
    completedAt?: Date;
  }): Investment {
    const now = new Date();
    
    return new Investment(
      props.id,
      props.userId,
      props.projectId,
      props.amount,
      props.type,
      props.status || InvestmentStatus.pending(),
      props.createdAt || now,
      props.updatedAt || now,
      props.approvedAt,
      props.completedAt
    );
  }

  // Getters
  public getId(): InvestmentId {
    return this._id;
  }

  public getUserId(): UserId {
    return this._userId;
  }

  public getProjectId(): ProjectId {
    return this._projectId;
  }

  public getAmount(): Money {
    return this._amount;
  }

  public getType(): InvestmentType {
    return this._type;
  }

  public getStatus(): InvestmentStatus {
    return this._status;
  }

  public getCreatedAt(): Date {
    return this._createdAt;
  }

  public getUpdatedAt(): Date {
    return this._updatedAt;
  }

  public getApprovedAt(): Date | undefined {
    return this._approvedAt;
  }

  public getCompletedAt(): Date | undefined {
    return this._completedAt;
  }

  // Business Logic Methods

  /**
   * Calculates expected return based on investment type and period
   * Business rules:
   * - Contribution (출자금): 3-5% annual return
   * - Loan (조합원대출): 4-6% annual return
   */
  public calculateExpectedReturn(annualReturnRate: number, periodInYears: number): Money {
    if (annualReturnRate <= 0 || periodInYears <= 0) {
      throw new Error('Return rate and period must be positive');
    }

    // Validate return rate based on investment type
    if (this._type.isContribution() && (annualReturnRate < 0.03 || annualReturnRate > 0.05)) {
      throw new Error('Contribution return rate must be between 3% and 5%');
    }

    if (this._type.isLoan() && (annualReturnRate < 0.04 || annualReturnRate > 0.06)) {
      throw new Error('Loan return rate must be between 4% and 6%');
    }

    const totalReturn = this._amount.multiply(annualReturnRate * periodInYears);
    return totalReturn;
  }

  /**
   * Calculates annual dividend amount
   * Business rule: Dividends are calculated based on investment amount and project performance
   */
  public calculateAnnualDividend(projectReturnRate: number): Money {
    if (projectReturnRate < 0) {
      throw new Error('Project return rate cannot be negative');
    }

    if (!this.isEligibleForDividends()) {
      return Money.zero();
    }

    return this._amount.multiply(projectReturnRate);
  }

  /**
   * Checks if investment can be processed (approved/rejected)
   * Business rule: Only pending investments can be processed
   */
  public canBeProcessed(): boolean {
    return this._status.isPending();
  }

  /**
   * Checks if investment can be cancelled
   * Business rule: Only pending or approved investments can be cancelled
   */
  public canBeCancelled(): boolean {
    return this._status.canBeCancelled();
  }

  /**
   * Checks if investment is eligible for dividends
   * Business rule: Only approved or completed investments are eligible
   */
  public isEligibleForDividends(): boolean {
    return this._status.isActive();
  }

  /**
   * Approves the investment
   * Business rule: Can only approve pending investments
   */
  public approve(): void {
    if (!this.canBeProcessed()) {
      throw new Error('Investment cannot be approved in current status');
    }

    this._status = InvestmentStatus.approved();
    this._approvedAt = new Date();
    this._updatedAt = new Date();
  }

  /**
   * Rejects the investment
   * Business rule: Can only reject pending investments
   */
  public reject(): void {
    if (!this.canBeProcessed()) {
      throw new Error('Investment cannot be rejected in current status');
    }

    this._status = InvestmentStatus.rejected();
    this._updatedAt = new Date();
  }

  /**
   * Completes the investment
   * Business rule: Can only complete approved investments
   */
  public complete(): void {
    if (!this._status.isApproved()) {
      throw new Error('Investment must be approved before completion');
    }

    this._status = InvestmentStatus.completed();
    this._completedAt = new Date();
    this._updatedAt = new Date();
  }

  /**
   * Cancels the investment
   * Business rule: Can only cancel pending or approved investments
   */
  public cancel(): void {
    if (!this.canBeCancelled()) {
      throw new Error('Investment cannot be cancelled in current status');
    }

    this._status = InvestmentStatus.cancelled();
    this._updatedAt = new Date();
  }

  /**
   * Updates the investment status
   * Business rule: Status transitions must be valid
   */
  public updateStatus(newStatus: InvestmentStatus): void {
    // Validate status transition
    if (!this.isValidStatusTransition(this._status, newStatus)) {
      throw new Error(`Invalid status transition from ${this._status.value} to ${newStatus.value}`);
    }

    this._status = newStatus;
    this._updatedAt = new Date();

    // Set specific timestamps based on status
    if (newStatus.isApproved() && !this._approvedAt) {
      this._approvedAt = new Date();
    }

    if (newStatus.isCompleted() && !this._completedAt) {
      this._completedAt = new Date();
    }
  }

  /**
   * Gets expected return for this investment
   * Returns a Money object representing expected return
   */
  public getExpectedReturn(): Money | undefined {
    // This would typically be calculated based on project data
    // For now, return a simple calculation based on investment type
    if (this._type.isContribution()) {
      return this._amount.multiply(0.04); // 4% annual return for contributions
    } else if (this._type.isLoan()) {
      return this._amount.multiply(0.05); // 5% annual return for loans
    }
    
    return undefined;
  }

  /**
   * Validates if a status transition is allowed
   */
  private isValidStatusTransition(currentStatus: InvestmentStatus, newStatus: InvestmentStatus): boolean {
    const current = currentStatus.value;
    const next = newStatus.value;

    // Define valid transitions
    const validTransitions: Record<string, string[]> = {
      'PENDING': ['APPROVED', 'CANCELLED', 'REJECTED'],
      'APPROVED': ['COMPLETED', 'CANCELLED'],
      'COMPLETED': [], // Terminal state
      'CANCELLED': [], // Terminal state
      'REJECTED': []   // Terminal state
    };

    return validTransitions[current]?.includes(next) || false;
  }

  /**
   * Gets investment duration in days
   */
  public getDurationInDays(): number {
    const endDate = this._completedAt || new Date();
    const startDate = this._approvedAt || this._createdAt;
    
    return Math.floor((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));
  }

  /**
   * Validates investment data
   */
  public validate(): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];

    // Amount validation
    if (this._amount.isZero()) {
      errors.push('Investment amount must be greater than zero');
    }

    if (this._amount.isLessThan(new Money(100000))) {
      errors.push('Minimum investment amount is 100,000 KRW');
    }

    // Status transition validation
    if (this._status.isApproved() && !this._approvedAt) {
      errors.push('Approved investment must have approval date');
    }

    if (this._status.isCompleted() && !this._completedAt) {
      errors.push('Completed investment must have completion date');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  /**
   * Gets investment summary for reporting
   */
  public getSummary(): {
    id: string;
    userId: string;
    projectId: string;
    amount: number;
    type: string;
    status: string;
    createdAt: Date;
    durationInDays: number;
  } {
    return {
      id: this._id.value,
      userId: this._userId.value,
      projectId: this._projectId.value,
      amount: this._amount.value,
      type: this._type.value,
      status: this._status.value,
      createdAt: this._createdAt,
      durationInDays: this.getDurationInDays()
    };
  }

  /**
   * Equality check based on investment ID
   */
  public equals(other: Investment): boolean {
    return this._id.equals(other._id);
  }

  /**
   * String representation
   */
  public toString(): string {
    return `Investment(${this._id.value}, ${this._amount.toString()}, ${this._status.value})`;
  }
}