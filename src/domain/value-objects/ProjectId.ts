import { randomUUID } from 'crypto';

/**
 * ProjectId Value Object
 * Represents unique project identifiers with validation and immutability
 */
export class ProjectId {
  private readonly _value: string;

  constructor(value: string) {
    if (!value || typeof value !== 'string') {
      throw new Error('ProjectId value is required and must be a string');
    }

    const trimmedValue = value.trim();
    
    if (!this.isValid(trimmedValue)) {
      throw new Error('Invalid ProjectId format');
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

  public equals(other: ProjectId): boolean {
    return this._value === other._value;
  }

  public toString(): string {
    return this._value;
  }

  public static generate(): ProjectId {
    return new ProjectId(randomUUID());
  }

  public static fromString(value: string): ProjectId {
    return new ProjectId(value);
  }
}