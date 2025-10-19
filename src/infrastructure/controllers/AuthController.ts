import { NextRequest, NextResponse } from 'next/server'
import { LoginUseCase } from '../../application/use-cases/LoginUseCase'
import { RegisterUseCase } from '../../application/use-cases/RegisterUseCase'
import { GetCurrentUserUseCase } from '../../application/use-cases/GetCurrentUserUseCase'
import { LogoutUseCase } from '../../application/use-cases/LogoutUseCase'
import { LoginRequest, RegisterRequest } from '../../application/dto/auth.dto'

export class AuthController {
  constructor(
    private readonly loginUseCase: LoginUseCase,
    private readonly registerUseCase: RegisterUseCase,
    private readonly getCurrentUserUseCase: GetCurrentUserUseCase,
    private readonly logoutUseCase: LogoutUseCase
  ) {}

  public async login(request: NextRequest): Promise<NextResponse> {
    try {
      const body: LoginRequest = await request.json()
      
      const response = await this.loginUseCase.execute(body)
      
      // 쿠키에 토큰 설정
      const nextResponse = NextResponse.json({
        success: true,
        data: response.user,
        message: 'Login successful',
        timestamp: new Date()
      })

      // HTTP-only 쿠키로 토큰 설정
      nextResponse.cookies.set('accessToken', response.accessToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 60 * 60 // 1 hour
      })

      nextResponse.cookies.set('refreshToken', response.refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 60 * 60 * 24 * 7 // 7 days
      })

      return nextResponse

    } catch (error) {
      console.error('Login error:', error)
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'AUTHENTICATION_ERROR',
            message: error instanceof Error ? error.message : 'Login failed'
          },
          timestamp: new Date()
        },
        { status: 401 }
      )
    }
  }

  public async register(request: NextRequest): Promise<NextResponse> {
    try {
      const body: RegisterRequest = await request.json()
      
      const response = await this.registerUseCase.execute(body)
      
      return NextResponse.json({
        success: true,
        data: response.user,
        message: 'User registered successfully',
        timestamp: new Date()
      })

    } catch (error) {
      console.error('Registration error:', error)
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'REGISTRATION_ERROR',
            message: error instanceof Error ? error.message : 'Registration failed'
          },
          timestamp: new Date()
        },
        { status: 400 }
      )
    }
  }

  public async getCurrentUser(request: NextRequest): Promise<NextResponse> {
    try {
      const token = request.cookies.get('accessToken')?.value

      if (!token) {
        return NextResponse.json(
          {
            success: false,
            error: {
              code: 'AUTHENTICATION_ERROR',
              message: 'No access token provided'
            },
            timestamp: new Date()
          },
          { status: 401 }
        )
      }

      // 토큰에서 사용자 ID 추출 (실제로는 TokenService를 사용해야 함)
      // 임시로 request에서 userId를 가져온다고 가정
      const userId = request.headers.get('x-user-id')
      
      if (!userId) {
        return NextResponse.json(
          {
            success: false,
            error: {
              code: 'AUTHENTICATION_ERROR',
              message: 'Invalid token'
            },
            timestamp: new Date()
          },
          { status: 401 }
        )
      }

      const response = await this.getCurrentUserUseCase.execute(userId)
      
      return NextResponse.json({
        success: true,
        data: response.user,
        timestamp: new Date()
      })

    } catch (error) {
      console.error('Get current user error:', error)
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'AUTHENTICATION_ERROR',
            message: error instanceof Error ? error.message : 'Failed to get user information'
          },
          timestamp: new Date()
        },
        { status: 401 }
      )
    }
  }

  public async logout(request: NextRequest): Promise<NextResponse> {
    try {
      const refreshToken = request.cookies.get('refreshToken')?.value
      const userId = request.headers.get('x-user-id')

      if (refreshToken) {
        await this.logoutUseCase.execute(refreshToken, userId || undefined)
      }

      // 쿠키 삭제
      const response = NextResponse.json({
        success: true,
        message: 'Logout successful',
        timestamp: new Date()
      })

      response.cookies.delete('accessToken')
      response.cookies.delete('refreshToken')

      return response

    } catch (error) {
      console.error('Logout error:', error)
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'LOGOUT_ERROR',
            message: error instanceof Error ? error.message : 'Logout failed'
          },
          timestamp: new Date()
        },
        { status: 500 }
      )
    }
  }
}