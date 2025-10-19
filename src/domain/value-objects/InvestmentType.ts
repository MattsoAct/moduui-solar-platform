/**
 * InvestmentType Value Object
 * Represents the type of investment with validation and immutability
 */
export class InvestmentType {
  private readonly _type: 'contribution' | 'loan';

  constructor(type: string) {
    if (!type || typeof type !== 'string') {
      throw new Error('InvestmentType value is required and must be a string');
    }

    const normalizedType = type.toLowerCase().trim();
    
    if (!this.isValidType(normalizedType)) {
      throw new Error('Invalid investment type. Must be one of: contribution, loan');
    }

    this._type = normalizedType as 'contribution' | 'loan';
  }

  public get value(): string {
    return this._type;
  }

  private isValidType(type: string): boolean {
    return ['contribution', 'loan'].includes(type);
  }

  public isContribution(): boolean {
    return this._type === 'contribution';
  }

  public isLoan(): boolean {
    return this._type === 'loan';
  }

  public getDisplayName(): string {
    switch (this._type) {
      case 'contribution':
        return '출자금';
      case 'loan':
        return '조합원대출';
      default:
        return this._type;
    }
  }

  public equals(other: InvestmentType): boolean {
    return this._type === other._type;
  }

  public toString(): string {
    return this._type;
  }

  public static contribution(): InvestmentType {
    return new InvestmentType('contribution');
  }

  public static loan(): InvestmentType {
    return new InvestmentType('loan');
  }

  public static fromString(type: string): InvestmentType {
    return new InvestmentType(type);
  }
}