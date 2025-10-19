/**
 * VerificationStatus Value Object
 * Represents user verification status with validation and immutability
 */
export class VerificationStatus {
  private readonly _status: 'pending' | 'verified' | 'rejected' | 'expired';

  constructor(status: string) {
    if (!status || typeof status !== 'string') {
      throw new Error('VerificationStatus value is required and must be a string');
    }

    const normalizedStatus = status.toLowerCase().trim();
    
    if (!this.isValidStatus(normalizedStatus)) {
      throw new Error('Invalid verification status. Must be one of: pending, verified, rejected, expired');
    }

    this._status = normalizedStatus as 'pending' | 'verified' | 'rejected' | 'expired';
  }

  public get value(): string {
    return this._status;
  }

  private isValidStatus(status: string): boolean {
    return ['pending', 'verified', 'rejected', 'expired'].includes(status);
  }

  public isVerified(): boolean {
    return this._status === 'verified';
  }

  public isPending(): boolean {
    return this._status === 'pending';
  }

  public isRejected(): boolean {
    return this._status === 'rejected';
  }

  public isExpired(): boolean {
    return this._status === 'expired';
  }

  public canInvest(): boolean {
    return this.isVerified();
  }

  public equals(other: VerificationStatus): boolean {
    return this._status === other._status;
  }

  public toString(): string {
    return this._status;
  }

  public static pending(): VerificationStatus {
    return new VerificationStatus('pending');
  }

  public static verified(): VerificationStatus {
    return new VerificationStatus('verified');
  }

  public static rejected(): VerificationStatus {
    return new VerificationStatus('rejected');
  }

  public static expired(): VerificationStatus {
    return new VerificationStatus('expired');
  }

  public static fromString(status: string): VerificationStatus {
    return new VerificationStatus(status);
  }
}