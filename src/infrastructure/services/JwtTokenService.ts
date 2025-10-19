import { SignJWT, jwtVerify } from 'jose'
import { TokenService } from '../../application/interfaces/auth-services'

export class JwtTokenService implements TokenService {
  private readonly jwtSecret: Uint8Array
  private readonly jwtRefreshSecret: Uint8Array

  constructor() {
    this.jwtSecret = new TextEncoder().encode(
      process.env.JWT_SECRET || 'fallback-secret-key'
    )
    this.jwtRefreshSecret = new TextEncoder().encode(
      process.env.JWT_REFRESH_SECRET || 'fallback-refresh-secret-key'
    )
  }

  public async generateAccessToken(payload: { userId: string; email: string }): Promise<string> {
    return await new SignJWT(payload)
      .setProtectedHeader({ alg: 'HS256' })
      .setIssuedAt()
      .setExpirationTime('1h')
      .sign(this.jwtSecret)
  }

  public async generateRefreshToken(payload: { userId: string; email: string }): Promise<string> {
    return await new SignJWT(payload)
      .setProtectedHeader({ alg: 'HS256' })
      .setIssuedAt()
      .setExpirationTime('7d')
      .sign(this.jwtRefreshSecret)
  }

  public async verifyAccessToken(token: string): Promise<{ userId: string; email: string } | null> {
    try {
      const { payload } = await jwtVerify(token, this.jwtSecret)
      return payload as { userId: string; email: string }
    } catch (error) {
      return null
    }
  }

  public async verifyRefreshToken(token: string): Promise<{ userId: string; email: string } | null> {
    try {
      const { payload } = await jwtVerify(token, this.jwtRefreshSecret)
      return payload as { userId: string; email: string }
    } catch (error) {
      return null
    }
  }
}