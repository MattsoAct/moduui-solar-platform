import { Suspense } from 'react'
import { PageTransition } from '@/components/ui/PageTransition'
import { LoginForm } from './LoginForm'

export default function LoginPage() {
  return (
    <PageTransition>
      <div className="min-h-screen bg-gray-50 flex items-center justify-center py-12 px-4">
        <Suspense fallback={
          <div className="max-w-md w-full text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">로딩 중...</p>
          </div>
        }>
          <LoginForm />
        </Suspense>
      </div>
    </PageTransition>
  )
}
