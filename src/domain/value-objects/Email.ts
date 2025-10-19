/**
 * Email Value Object
 * Represents email addresses with validation and immutability
 */
export class Email {
  private readonly _value: string;

  constructor(value: string) {
    if (!value || typeof value !== 'string') {
      throw new Error('Email value is required and must be a string');
    }

    const trimmedValue = value.trim().toLowerCase();
    
    if (!this.isValid(trimmedValue)) {
      throw new Error('Invalid email format');
    }

    this._value = trimmedValue;
  }

  public get value(): string {
    return this._value;
  }

  public getValue(): string {
    return this._value;
  }

  public static create(value: string): Email {
    return new Email(value);
  }

  private isValid(email: string): boolean {
    // RFC 5322 compliant email regex (simplified but robust)
    const emailRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;
    
    if (!emailRegex.test(email)) {
      return false;
    }

    // Additional validation rules
    if (email.length > 254) {
      return false;
    }

    const [localPart, domain] = email.split('@');
    
    if (localPart.length > 64) {
      return false;
    }

    if (domain.length > 253) {
      return false;
    }

    return true;
  }

  public getDomain(): string {
    return this._value.split('@')[1];
  }

  public getLocalPart(): string {
    return this._value.split('@')[0];
  }

  public equals(other: Email): boolean {
    return this._value === other._value;
  }

  public toString(): string {
    return this._value;
  }
}