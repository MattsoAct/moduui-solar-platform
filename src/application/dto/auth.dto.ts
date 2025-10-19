export interface LoginRequest {
  email: string
  password: string
}

export interface LoginResponse {
  user: {
    id: string
    email: string
    phoneNumber: string
    isVerified: boolean
    member?: {
      id: string
      name: string
      memberNumber: string
      status: string
    } | null
  }
  accessToken: string
  refreshToken: string
}

export interface RegisterRequest {
  email: string
  password: string
  phoneNumber: string
  name: string
  residentNumber: string
  address: string
  bankAccount: string
}

export interface RegisterResponse {
  user: {
    id: string
    email: string
    phoneNumber: string
    isVerified: boolean
    member: {
      id: string
      memberNumber: string
      name: string
      joinDate: Date
      status: string
    }
  }
}

export interface GetCurrentUserResponse {
  user: {
    id: string
    email: string
    phoneNumber: string
    isVerified: boolean
    member?: {
      id: string
      name: string
      memberNumber: string
      status: string
    } | null
  }
}

export interface RefreshTokenRequest {
  refreshToken: string
}

export interface RefreshTokenResponse {
  accessToken: string
  refreshToken: string
}