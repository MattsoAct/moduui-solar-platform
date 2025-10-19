import { randomUUID } from 'crypto';

/**
 * UserId Value Object
 * Represents unique user identifiers with validation and immutability
 */
export class UserId {
  private readonly _value: string;

  constructor(value: string) {
    if (!value || typeof value !== 'string') {
      throw new Error('UserId value is required and must be a string');
    }

    const trimmedValue = value.trim();
    
    if (!this.isValid(trimmedValue)) {
      throw new Error('Invalid UserId format');
    }

    this._value = trimmedValue;
  }

  public get value(): string {
    return this._value;
  }

  public getValue(): string {
    return this._value;
  }

  private isValid(id: string): boolean {
    // UUID v4 format validation
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    return uuidRegex.test(id);
  }

  public equals(other: UserId): boolean {
    return this._value === other._value;
  }

  public toString(): string {
    return this._value;
  }

  public static generate(): UserId {
    return new UserId(randomUUID());
  }

  public static fromString(value: string): UserId {
    return new UserId(value);
  }
}