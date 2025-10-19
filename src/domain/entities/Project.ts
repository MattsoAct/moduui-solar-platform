import { ProjectId, Money, ProjectStatus } from '../value-objects';

/**
 * Project Domain Entity
 * Represents a solar energy project with business logic for investment management and status tracking
 */
export class Project {
  private constructor(
    private readonly _id: ProjectId,
    private readonly _name: string,
    private readonly _description: string,
    private readonly _location: string,
    private readonly _capacity: number, // in kW
    private readonly _targetAmount: Money,
    private _currentAmount: Money,
    private _status: ProjectStatus,
    private readonly _expectedReturnRate: number,
    private readonly _startDate: Date,
    private readonly _endDate: Date,
    private readonly _createdAt: Date,
    private _updatedAt: Date,
    private _completedAt?: Date
  ) {}

  // Factory method for creating new projects
  public static create(props: {
    id: ProjectId;
    name: string;
    description: string;
    location: string;
    capacity: number;
    targetAmount: Money;
    currentAmount?: Money;
    status?: ProjectStatus;
    expectedReturnRate: number;
    startDate: Date;
    endDate: Date;
    createdAt?: Date;
    updatedAt?: Date;
    completedAt?: Date;
  }): Project {
    const now = new Date();
    
    return new Project(
      props.id,
      props.name,
      props.description,
      props.location,
      props.capacity,
      props.targetAmount,
      props.currentAmount || Money.zero(),
      props.status || ProjectStatus.planning(),
      props.expectedReturnRate,
      props.startDate,
      props.endDate,
      props.createdAt || now,
      props.updatedAt || now,
      props.completedAt
    );
  }

  // Getters
  public getId(): ProjectId {
    return this._id;
  }

  public getName(): string {
    return this._name;
  }

  public getDescription(): string {
    return this._description;
  }

  public getLocation(): string {
    return this._location;
  }

  public getCapacity(): number {
    return this._capacity;
  }

  public getTargetAmount(): Money {
    return this._targetAmount;
  }

  public getCurrentAmount(): Money {
    return this._currentAmount;
  }

  public getStatus(): ProjectStatus {
    return this._status;
  }

  public getExpectedReturnRate(): number {
    return this._expectedReturnRate;
  }

  public getStartDate(): Date {
    return this._startDate;
  }

  public getEndDate(): Date {
    return this._endDate;
  }

  public getCreatedAt(): Date {
    return this._createdAt;
  }

  public getUpdatedAt(): Date {
    return this._updatedAt;
  }

  public getCompletedAt(): Date | undefined {
    return this._completedAt;
  }

  // Business Logic Methods

  /**
   * Checks if project can accept new investments
   * Business rules:
   * - Project must be in fundraising status
   * - Current amount must be less than target amount
   * - Project must not be past its end date
   */
  public canAcceptInvestments(): boolean {
    if (!this._status.canAcceptInvestments()) {
      return false;
    }

    if (this._currentAmount.isGreaterThan(this._targetAmount) || 
        this._currentAmount.equals(this._targetAmount)) {
      return false;
    }

    if (new Date() > this._endDate) {
      return false;
    }

    return true;
  }

  /**
   * Checks if a specific investment amount can be accepted
   * Business rule: Investment cannot exceed remaining target amount
   */
  public canAcceptInvestment(amount: Money): boolean {
    if (!this.canAcceptInvestments()) {
      return false;
    }

    const remainingAmount = this._targetAmount.subtract(this._currentAmount);
    return amount.isLessThan(remainingAmount) || amount.equals(remainingAmount);
  }

  /**
   * Adds investment amount to current total
   * Business rule: Can only add investment if project can accept it
   */
  public addInvestment(amount: Money): void {
    if (!this.canAcceptInvestment(amount)) {
      throw new Error('Project cannot accept this investment amount');
    }

    this._currentAmount = this._currentAmount.add(amount);
    this._updatedAt = new Date();

    // Check if target is reached
    if (this._currentAmount.equals(this._targetAmount)) {
      this.moveToConstruction();
    }
  }

  /**
   * Calculates funding progress as percentage
   */
  public getFundingProgress(): number {
    if (this._targetAmount.isZero()) {
      return 0;
    }

    const progress = (this._currentAmount.value / this._targetAmount.value) * 100;
    return Math.min(progress, 100);
  }

  /**
   * Gets remaining amount needed to reach target
   */
  public getRemainingAmount(): Money {
    if (this._currentAmount.isGreaterThan(this._targetAmount) || 
        this._currentAmount.equals(this._targetAmount)) {
      return Money.zero();
    }

    return this._targetAmount.subtract(this._currentAmount);
  }

  /**
   * Checks if project is fully funded
   */
  public isFullyFunded(): boolean {
    return this._currentAmount.equals(this._targetAmount) || 
           this._currentAmount.isGreaterThan(this._targetAmount);
  }

  /**
   * Moves project to fundraising status
   * Business rule: Can only move from planning to fundraising
   */
  public startFundraising(): void {
    if (!this._status.isPlanning()) {
      throw new Error('Project must be in planning status to start fundraising');
    }

    this._status = ProjectStatus.fundraising();
    this._updatedAt = new Date();
  }

  /**
   * Moves project to construction status
   * Business rule: Can only move from fundraising when fully funded
   */
  public moveToConstruction(): void {
    if (!this._status.isFundraising()) {
      throw new Error('Project must be in fundraising status to move to construction');
    }

    if (!this.isFullyFunded()) {
      throw new Error('Project must be fully funded to move to construction');
    }

    this._status = ProjectStatus.construction();
    this._updatedAt = new Date();
  }

  /**
   * Moves project to operational status
   * Business rule: Can only move from construction
   */
  public startOperation(): void {
    if (!this._status.isConstruction()) {
      throw new Error('Project must be in construction status to start operation');
    }

    this._status = ProjectStatus.operational();
    this._updatedAt = new Date();
  }

  /**
   * Completes the project
   * Business rule: Can only complete from operational status
   */
  public complete(): void {
    if (!this._status.isOperational()) {
      throw new Error('Project must be operational to be completed');
    }

    this._status = ProjectStatus.completed();
    this._completedAt = new Date();
    this._updatedAt = new Date();
  }

  /**
   * Cancels the project
   * Business rule: Can cancel from any status except completed
   */
  public cancel(): void {
    if (this._status.isCompleted()) {
      throw new Error('Cannot cancel completed project');
    }

    this._status = ProjectStatus.cancelled();
    this._updatedAt = new Date();
  }

  /**
   * Calculates expected annual energy generation
   * Business rule: Based on capacity and average solar hours in Korea (4.5 hours/day)
   */
  public calculateExpectedAnnualGeneration(): number {
    const averageSolarHoursPerDay = 4.5;
    const daysPerYear = 365;
    
    return this._capacity * averageSolarHoursPerDay * daysPerYear;
  }

  /**
   * Calculates expected annual revenue
   * Business rule: Based on energy generation and current SMP (System Marginal Price)
   */
  public calculateExpectedAnnualRevenue(smpPerKwh: number): Money {
    const annualGeneration = this.calculateExpectedAnnualGeneration();
    const revenueAmount = Math.round(annualGeneration * smpPerKwh);
    
    return new Money(revenueAmount);
  }

  /**
   * Gets project duration in days
   */
  public getDurationInDays(): number {
    return Math.floor((this._endDate.getTime() - this._startDate.getTime()) / (1000 * 60 * 60 * 24));
  }

  /**
   * Checks if project is currently active (operational or construction)
   */
  public isActive(): boolean {
    return this._status.isOperational() || this._status.isConstruction();
  }

  /**
   * Validates project data
   */
  public validate(): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];

    // Basic validation
    if (!this._name || this._name.trim().length < 3) {
      errors.push('Project name must be at least 3 characters long');
    }

    if (!this._description || this._description.trim().length < 10) {
      errors.push('Project description must be at least 10 characters long');
    }

    if (!this._location || this._location.trim().length < 3) {
      errors.push('Project location must be specified');
    }

    if (this._capacity <= 0) {
      errors.push('Project capacity must be greater than zero');
    }

    if (this._targetAmount.isZero()) {
      errors.push('Target amount must be greater than zero');
    }

    if (this._expectedReturnRate <= 0 || this._expectedReturnRate > 0.2) {
      errors.push('Expected return rate must be between 0% and 20%');
    }

    // Date validation
    if (this._startDate >= this._endDate) {
      errors.push('Start date must be before end date');
    }

    // Status-specific validation
    if (this._status.isCompleted() && !this._completedAt) {
      errors.push('Completed project must have completion date');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  /**
   * Gets project summary for reporting
   */
  public getSummary(): {
    id: string;
    name: string;
    location: string;
    capacity: number;
    targetAmount: number;
    currentAmount: number;
    fundingProgress: number;
    status: string;
    expectedReturnRate: number;
    durationInDays: number;
  } {
    return {
      id: this._id.value,
      name: this._name,
      location: this._location,
      capacity: this._capacity,
      targetAmount: this._targetAmount.value,
      currentAmount: this._currentAmount.value,
      fundingProgress: this.getFundingProgress(),
      status: this._status.value,
      expectedReturnRate: this._expectedReturnRate,
      durationInDays: this.getDurationInDays()
    };
  }

  /**
   * Equality check based on project ID
   */
  public equals(other: Project): boolean {
    return this._id.equals(other._id);
  }

  /**
   * String representation
   */
  public toString(): string {
    return `Project(${this._id.value}, ${this._name}, ${this._status.value})`;
  }
}