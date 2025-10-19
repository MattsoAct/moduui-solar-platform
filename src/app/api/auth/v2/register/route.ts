import { NextRequest } from 'next/server'
import { createAuthController } from '@/frameworks/web/di/container'

const authController = createAuthController()

export async function POST(request: NextRequest) {
  return authController.register(request)
}