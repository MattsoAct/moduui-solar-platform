/**
 * ProjectStatus Value Object
 * Represents project status with validation and immutability
 */
export class ProjectStatus {
  private readonly _status: 'planning' | 'fundraising' | 'construction' | 'operational' | 'completed' | 'cancelled';

  constructor(status: string) {
    if (!status || typeof status !== 'string') {
      throw new Error('ProjectStatus value is required and must be a string');
    }

    const normalizedStatus = status.toLowerCase().trim();
    
    if (!this.isValidStatus(normalizedStatus)) {
      throw new Error('Invalid project status. Must be one of: planning, fundraising, construction, operational, completed, cancelled');
    }

    this._status = normalizedStatus as 'planning' | 'fundraising' | 'construction' | 'operational' | 'completed' | 'cancelled';
  }

  public get value(): string {
    return this._status;
  }

  private isValidStatus(status: string): boolean {
    return ['planning', 'fundraising', 'construction', 'operational', 'completed', 'cancelled'].includes(status);
  }

  public isPlanning(): boolean {
    return this._status === 'planning';
  }

  public isFundraising(): boolean {
    return this._status === 'fundraising';
  }

  public isConstruction(): boolean {
    return this._status === 'construction';
  }

  public isOperational(): boolean {
    return this._status === 'operational';
  }

  public isCompleted(): boolean {
    return this._status === 'completed';
  }

  public isCancelled(): boolean {
    return this._status === 'cancelled';
  }

  public canAcceptInvestments(): boolean {
    return this.isFundraising();
  }

  public isActive(): boolean {
    return !this.isCompleted() && !this.isCancelled();
  }

  public canGenerateReturns(): boolean {
    return this.isOperational() || this.isCompleted();
  }

  public getDisplayName(): string {
    switch (this._status) {
      case 'planning':
        return '기획중';
      case 'fundraising':
        return '모집중';
      case 'construction':
        return '건설중';
      case 'operational':
        return '운영중';
      case 'completed':
        return '완료됨';
      case 'cancelled':
        return '취소됨';
      default:
        return this._status;
    }
  }

  public equals(other: ProjectStatus): boolean {
    return this._status === other._status;
  }

  public toString(): string {
    return this._status;
  }

  public static planning(): ProjectStatus {
    return new ProjectStatus('planning');
  }

  public static fundraising(): ProjectStatus {
    return new ProjectStatus('fundraising');
  }

  public static construction(): ProjectStatus {
    return new ProjectStatus('construction');
  }

  public static operational(): ProjectStatus {
    return new ProjectStatus('operational');
  }

  public static completed(): ProjectStatus {
    return new ProjectStatus('completed');
  }

  public static cancelled(): ProjectStatus {
    return new ProjectStatus('cancelled');
  }

  public static fromString(status: string): ProjectStatus {
    return new ProjectStatus(status);
  }
}