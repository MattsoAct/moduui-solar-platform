import { randomUUID } from 'crypto';

/**
 * InvestmentId Value Object
 * Represents unique investment identifiers with validation and immutability
 */
export class InvestmentId {
  private readonly _value: string;

  constructor(value: string) {
    if (!value || typeof value !== 'string') {
      throw new Error('InvestmentId value is required and must be a string');
    }

    const trimmedValue = value.trim();
    
    if (!this.isValid(trimmedValue)) {
      throw new Error('Invalid InvestmentId format');
    }

    this._value = trimmedValue;
  }

  public get value(): string {
    return this._value;
  }

  private isValid(id: string): boolean {
    // UUID v4 format validation
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    return uuidRegex.test(id);
  }

  public equals(other: InvestmentId): boolean {
    return this._value === other._value;
  }

  public toString(): string {
    return this._value;
  }

  public static generate(): InvestmentId {
    return new InvestmentId(randomUUID());
  }

  public static fromString(value: string): InvestmentId {
    return new InvestmentId(value);
  }
}