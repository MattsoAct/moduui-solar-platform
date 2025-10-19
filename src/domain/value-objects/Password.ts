export class Password {
  private constructor(private readonly value: string) {}

  public static create(password: string): Password {
    if (!password || password.length < 8) {
      throw new Error('Password must be at least 8 characters long')
    }

    if (!this.hasValidFormat(password)) {
      throw new Error('Password must contain at least one letter and one number')
    }

    return new Password(password)
  }

  public static fromHash(hashedPassword: string): Password {
    if (!hashedPassword) {
      throw new Error('Hashed password cannot be empty')
    }
    return new Password(hashedPassword)
  }

  private static hasValidFormat(password: string): boolean {
    const hasLetter = /[A-Za-z]/.test(password)
    const hasNumber = /\d/.test(password)
    return hasLetter && hasNumber
  }

  public getValue(): string {
    return this.value
  }

  public equals(other: Password): boolean {
    return this.value === other.value
  }
}