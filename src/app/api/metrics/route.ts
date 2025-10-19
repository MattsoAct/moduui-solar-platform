import { NextRequest } from 'next/server'
import { RequestScopeMiddleware } from '@/frameworks/web/middleware/RequestScopeMiddleware'

export async function GET(request: NextRequest) {
  return RequestScopeMiddleware.metrics(request)
}