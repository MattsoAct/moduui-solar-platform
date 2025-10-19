export class SessionToken {
  private constructor(private readonly value: string) {}

  public static create(token: string): SessionToken {
    if (!token || token.trim().length === 0) {
      throw new Error('Session token cannot be empty')
    }
    return new SessionToken(token)
  }

  public getValue(): string {
    return this.value
  }

  public equals(other: SessionToken): boolean {
    return this.value === other.value
  }
}