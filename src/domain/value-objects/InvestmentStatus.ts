/**
 * InvestmentStatus Value Object
 * Represents investment status with validation and immutability
 */
export class InvestmentStatus {
  private readonly _status: 'pending' | 'approved' | 'rejected' | 'completed' | 'cancelled';

  constructor(status: string) {
    if (!status || typeof status !== 'string') {
      throw new Error('InvestmentStatus value is required and must be a string');
    }

    const normalizedStatus = status.toLowerCase().trim();
    
    if (!this.isValidStatus(normalizedStatus)) {
      throw new Error('Invalid investment status. Must be one of: pending, approved, rejected, completed, cancelled');
    }

    this._status = normalizedStatus as 'pending' | 'approved' | 'rejected' | 'completed' | 'cancelled';
  }

  public get value(): string {
    return this._status;
  }

  private isValidStatus(status: string): boolean {
    return ['pending', 'approved', 'rejected', 'completed', 'cancelled'].includes(status);
  }

  public isPending(): boolean {
    return this._status === 'pending';
  }

  public isApproved(): boolean {
    return this._status === 'approved';
  }

  public isRejected(): boolean {
    return this._status === 'rejected';
  }

  public isCompleted(): boolean {
    return this._status === 'completed';
  }

  public isCancelled(): boolean {
    return this._status === 'cancelled';
  }

  public canBeProcessed(): boolean {
    return this.isPending();
  }

  public canBeCancelled(): boolean {
    return this.isPending() || this.isApproved();
  }

  public isActive(): boolean {
    return this.isApproved() || this.isCompleted();
  }

  public getDisplayName(): string {
    switch (this._status) {
      case 'pending':
        return '대기중';
      case 'approved':
        return '승인됨';
      case 'rejected':
        return '거절됨';
      case 'completed':
        return '완료됨';
      case 'cancelled':
        return '취소됨';
      default:
        return this._status;
    }
  }

  public equals(other: InvestmentStatus): boolean {
    return this._status === other._status;
  }

  public toString(): string {
    return this._status;
  }

  public static pending(): InvestmentStatus {
    return new InvestmentStatus('pending');
  }

  public static approved(): InvestmentStatus {
    return new InvestmentStatus('approved');
  }

  public static rejected(): InvestmentStatus {
    return new InvestmentStatus('rejected');
  }

  public static completed(): InvestmentStatus {
    return new InvestmentStatus('completed');
  }

  public static cancelled(): InvestmentStatus {
    return new InvestmentStatus('cancelled');
  }

  public static fromString(status: string): InvestmentStatus {
    return new InvestmentStatus(status);
  }
}