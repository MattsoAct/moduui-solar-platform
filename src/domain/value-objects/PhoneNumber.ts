/**
 * PhoneNumber Value Object
 * Represents Korean phone numbers with validation and immutability
 */
export class PhoneNumber {
  private readonly _value: string;

  constructor(value: string) {
    if (!value || typeof value !== 'string') {
      throw new Error('Phone number value is required and must be a string');
    }

    const normalizedValue = this.normalize(value);
    
    if (!this.isValid(normalizedValue)) {
      throw new Error('Invalid Korean phone number format');
    }

    this._value = normalizedValue;
  }

  public get value(): string {
    return this._value;
  }

  public getValue(): string {
    return this._value;
  }

  public static create(value: string): PhoneNumber {
    return new PhoneNumber(value);
  }

  private normalize(phoneNumber: string): string {
    // Remove all non-digit characters
    const digitsOnly = phoneNumber.replace(/\D/g, '');
    
    // Add country code if missing
    if (digitsOnly.startsWith('010') || digitsOnly.startsWith('011') || 
        digitsOnly.startsWith('016') || digitsOnly.startsWith('017') || 
        digitsOnly.startsWith('018') || digitsOnly.startsWith('019')) {
      return '+82' + digitsOnly.substring(1);
    }
    
    if (digitsOnly.startsWith('82')) {
      return '+' + digitsOnly;
    }
    
    return digitsOnly;
  }

  private isValid(phoneNumber: string): boolean {
    // Korean phone number patterns
    const patterns = [
      /^\+8210\d{8}$/, // Mobile: +82 10 XXXX XXXX
      /^\+8211\d{8}$/, // Mobile: +82 11 XXXX XXXX
      /^\+8216\d{7}$/, // Mobile: +82 16 XXX XXXX
      /^\+8217\d{7}$/, // Mobile: +82 17 XXX XXXX
      /^\+8218\d{7}$/, // Mobile: +82 18 XXX XXXX
      /^\+8219\d{7}$/, // Mobile: +82 19 XXX XXXX
      /^\+822\d{7,8}$/, // Seoul landline: +82 2 XXX XXXX or +82 2 XXXX XXXX
      /^\+82(3[1-3]|4[1-4]|5[1-5]|6[1-4])\d{7}$/, // Other area codes
    ];

    return patterns.some(pattern => pattern.test(phoneNumber));
  }

  public getFormattedValue(): string {
    if (this._value.startsWith('+8210')) {
      const number = this._value.substring(4);
      return `010-${number.substring(0, 4)}-${number.substring(4)}`;
    }
    
    if (this._value.startsWith('+8211')) {
      const number = this._value.substring(4);
      return `011-${number.substring(0, 4)}-${number.substring(4)}`;
    }
    
    if (this._value.startsWith('+821')) {
      const number = this._value.substring(4);
      return `01${this._value.charAt(4)}-${number.substring(0, 3)}-${number.substring(3)}`;
    }
    
    if (this._value.startsWith('+822')) {
      const number = this._value.substring(4);
      if (number.length === 7) {
        return `02-${number.substring(0, 3)}-${number.substring(3)}`;
      } else {
        return `02-${number.substring(0, 4)}-${number.substring(4)}`;
      }
    }
    
    return this._value;
  }

  public isMobile(): boolean {
    return this._value.startsWith('+8210') || 
           this._value.startsWith('+8211') || 
           this._value.startsWith('+8216') || 
           this._value.startsWith('+8217') || 
           this._value.startsWith('+8218') || 
           this._value.startsWith('+8219');
  }

  public equals(other: PhoneNumber): boolean {
    return this._value === other._value;
  }

  public toString(): string {
    return this.getFormattedValue();
  }
}