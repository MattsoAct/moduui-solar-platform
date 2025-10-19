'use client'

import Link from 'next/link'
import Image from 'next/image'
import { motion } from 'framer-motion'
import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { MagneticButton, RippleEffect } from '@/components/ui/MicroInteractions'
import { LoadingSpinner } from '@/components/ui/LoadingSpinner'
import { SkipNavigation, HighContrastToggle, ScreenReaderOnly } from '@/components/ui/AccessibilityComponents'
import { useAuth } from '@/contexts/AuthContext'

export function Header() {
  const { user, logout, loading } = useAuth()
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

  const handleLogout = async () => {
    await logout()
  }

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen)
  }

  return (
    <>
      <SkipNavigation />
      <motion.header 
        className="border-b bg-white/80 backdrop-blur-md sticky top-0 z-50"
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        role="banner"
      >
        <div className="container mx-auto px-4">
          <div className="flex h-16 items-center justify-between">
            <Link
              href="/"
              className="outline-none focus:outline-none focus-visible:outline-none active:outline-none focus:ring-0 focus:border-0"
              aria-label="모두의 태양광 홈페이지로 이동"
            >
              <div className="relative h-[120px] w-[120px]">
                <Image
                  src="/images/logo/logo_2.png"
                  alt="모두의 태양광 로고"
                  fill
                  className="object-contain"
                  priority
                />
              </div>
            </Link>
            
            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center space-x-8" role="navigation" aria-label="주요 메뉴">
              <Link
                href="/projects"
                className="text-gray-700 hover:text-blue-600 transition-colors font-medium px-2 py-1"
              >
                투자하기
              </Link>
              <Link 
                href="/about"
                className="text-gray-700 hover:text-blue-600 transition-colors font-medium px-2 py-1"
              >
                서비스 소개
              </Link>
              <button 
                onClick={() => window.open('https://ksolar.mixon.io', '_blank', 'noopener,noreferrer')}
                className="text-gray-700 hover:text-blue-600 transition-colors font-medium px-2 py-1 cursor-pointer"
              >
                캠페인 참여
              </button>
            </nav>

            {/* Mobile Menu Button */}
            <button
              className="md:hidden p-2 rounded-md hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
              onClick={toggleMobileMenu}
              aria-expanded={isMobileMenuOpen}
              aria-controls="mobile-menu"
              aria-label="메뉴 열기"
            >
              <ScreenReaderOnly>
                {isMobileMenuOpen ? '메뉴 닫기' : '메뉴 열기'}
              </ScreenReaderOnly>
              <svg
                className="w-6 h-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                {isMobileMenuOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
            
            <div className="hidden md:flex items-center space-x-4">
              {loading ? (
                <div className="flex items-center space-x-2" role="status" aria-live="polite">
                  <LoadingSpinner size="sm" />
                  <span className="text-sm text-gray-500">로딩중...</span>
                </div>
              ) : user ? (
                <>
                  <div className="flex items-center space-x-2">
                    <span className="text-sm text-gray-600">
                      {user.member?.name || user.email}님
                    </span>
                    {user.member && (
                      <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded-full">
                        {user.member.memberNumber}
                      </span>
                    )}
                  </div>
                  <Link href="/dashboard">
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      className="hover:bg-blue-50 transition-colors"
                    >
                      대시보드
                    </Button>
                  </Link>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={handleLogout} 
                    className="hover:bg-red-50 hover:border-red-200 transition-colors"
                  >
                    로그아웃
                  </Button>
                </>
              ) : (
                <>
                  <Link href="/auth/login">
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      className="hover:bg-blue-50 transition-colors"
                    >
                      로그인
                    </Button>
                  </Link>
                  <Link href="/auth/register">
                    <Button 
                      size="sm" 
                      className="bg-blue-600 hover:bg-blue-700 text-white transition-all duration-300"
                    >
                      회원가입
                    </Button>
                  </Link>
                </>
              )}
            </div>
          </div>

          {/* Mobile Menu */}
          {isMobileMenuOpen && (
            <motion.div
              id="mobile-menu"
              className="md:hidden border-t border-gray-200 bg-white"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              role="navigation"
              aria-label="모바일 메뉴"
            >
              <div className="px-4 py-4 space-y-4">
                <Link
                  href="/projects"
                  className="block text-gray-600 hover:text-blue-600 transition-colors font-medium py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 rounded-md"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  투자하기
                </Link>
                <Link
                  href="/about"
                  className="block text-gray-600 hover:text-blue-600 transition-colors font-medium py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 rounded-md"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  서비스 소개
                </Link>
                <button
                  onClick={() => {
                    window.open('https://ksolar.mixon.io', '_blank', 'noopener,noreferrer')
                    setIsMobileMenuOpen(false)
                  }}
                  className="block w-full text-left text-gray-600 hover:text-blue-600 transition-colors font-medium py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 rounded-md cursor-pointer"
                >
                  캠페인 참여
                </button>
                
                <div className="pt-4 border-t border-gray-200 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">접근성 설정</span>
                    <HighContrastToggle />
                  </div>
                  
                  {user ? (
                    <div className="space-y-2">
                      <Link
                        href="/dashboard"
                        className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        onClick={() => setIsMobileMenuOpen(false)}
                      >
                        대시보드
                      </Link>
                      <button
                        onClick={() => {
                          handleLogout()
                          setIsMobileMenuOpen(false)
                        }}
                        className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        로그아웃
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <Link
                        href="/auth/login"
                        className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        onClick={() => setIsMobileMenuOpen(false)}
                      >
                        로그인
                      </Link>
                      <Link
                        href="/auth/register"
                        className="block w-full text-left px-4 py-2 text-sm bg-blue-600 text-white hover:bg-blue-700 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        onClick={() => setIsMobileMenuOpen(false)}
                      >
                        회원가입
                      </Link>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </div>
      </motion.header>
    </>
  )
}