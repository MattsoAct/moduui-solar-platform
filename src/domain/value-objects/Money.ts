/**
 * Money Value Object
 * Represents monetary amounts with validation and immutability
 */
export class Money {
  private readonly _amount: number;

  constructor(amount: number) {
    if (amount < 0) {
      throw new Error('Amount cannot be negative');
    }
    if (!Number.isFinite(amount)) {
      throw new Error('Amount must be a finite number');
    }
    if (Math.round(amount) !== amount) {
      throw new Error('Amount must be an integer (in smallest currency unit)');
    }
    
    this._amount = amount;
  }

  public get value(): number {
    return this._amount;
  }

  public add(other: Money): Money {
    return new Money(this._amount + other._amount);
  }

  public subtract(other: Money): Money {
    return new Money(this._amount - other._amount);
  }

  public multiply(factor: number): Money {
    if (!Number.isFinite(factor) || factor < 0) {
      throw new Error('Factor must be a positive finite number');
    }
    return new Money(Math.round(this._amount * factor));
  }

  public divide(divisor: number): Money {
    if (!Number.isFinite(divisor) || divisor <= 0) {
      throw new Error('Divisor must be a positive finite number');
    }
    return new Money(Math.round(this._amount / divisor));
  }

  public isGreaterThan(other: Money): boolean {
    return this._amount > other._amount;
  }

  public isLessThan(other: Money): boolean {
    return this._amount < other._amount;
  }

  public equals(other: Money): boolean {
    return this._amount === other._amount;
  }

  public isZero(): boolean {
    return this._amount === 0;
  }

  public toString(): string {
    return `₩${this._amount.toLocaleString()}`;
  }

  public static zero(): Money {
    return new Money(0);
  }

  public static fromWon(won: number): Money {
    return new Money(won);
  }
}