import { NextRequest } from 'next/server'
import { createAuthController } from '@/frameworks/web/di/container'

const authController = createAuthController()

export async function GET(request: NextRequest) {
  return authController.getCurrentUser(request)
}