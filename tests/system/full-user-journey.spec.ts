import { test, expect, Page } from '@playwright/test'

test.describe('Complete User Journey - System Integration', () => {
  let page: Page
  const testUser = {
    email: `test-${Date.now()}@example.com`,
    password: 'TestPassword123!',
    phoneNumber: '010-9999-8888',
    name: '테스트사용자'
  }

  test.beforeAll(async ({ browser }) => {
    page = await browser.newPage()
  })

  test.afterAll(async () => {
    await page.close()
  })

  test('Complete user journey from registration to investment', async () => {
    // 1. 홈페이지 방문
    await page.goto('/')
    await expect(page).toHaveTitle(/모두의 태양광/)
    
    // 2. 회원가입
    await page.click('text=회원가입')
    await expect(page).toHaveURL('/auth/register')
    
    await page.fill('input[name="email"]', testUser.email)
    await page.fill('input[name="password"]', testUser.password)
    await page.fill('input[name="confirmPassword"]', testUser.password)
    await page.fill('input[name="phoneNumber"]', testUser.phoneNumber)
    
    await page.check('input[name="agreeToTerms"]')
    await page.check('input[name="agreeToPrivacy"]')
    
    await page.click('button[type="submit"]')
    
    // 3. 본인인증 페이지로 이동
    await expect(page).toHaveURL('/verification')
    
    // Mock 본인인증 완료 (실제 환경에서는 실제 인증 필요)
    await page.evaluate(() => {
      localStorage.setItem('verification-completed', 'true')
    })
    
    // 4. 대시보드 접근
    await page.goto('/dashboard')
    await expect(page.locator('h1')).toContainText('대시보드')
    
    // 5. 프로젝트 목록 조회
    await page.goto('/projects')
    await expect(page.locator('[data-testid="project-card"]')).toHaveCount.greaterThan(0)
    
    // 6. 프로젝트 상세 조회
    await page.click('[data-testid="project-card"]:first-child')
    await expect(page).toHaveURL(/\/projects\/[^\/]+$/)
    await expect(page.locator('h1')).toBeVisible()
    
    // 7. 투자 신청
    await page.click('text=투자하기')
    await expect(page).toHaveURL(/\/projects\/[^\/]+\/invest/)
    
    await page.fill('input[name="contributionAmount"]', '1000000')
    await page.fill('input[name="loanAmount"]', '2000000')
    
    // 투자 계산기 확인
    await expect(page.locator('text=3,000,000원')).toBeVisible()
    
    await page.check('input[name="agreeToInvestmentTerms"]')
    await page.click('button[type="submit"]')
    
    // 8. 투자 완료 페이지
    await expect(page).toHaveURL(/\/projects\/[^\/]+\/invest\/success/)
    await expect(page.locator('text=투자 신청이 완료되었습니다')).toBeVisible()
    
    // 가상계좌 정보 확인
    await expect(page.locator('text=가상계좌')).toBeVisible()
    
    // 9. 대시보드에서 투자 내역 확인
    await page.goto('/dashboard')
    await page.click('button:has-text("투자 내역")')
    
    await expect(page.locator('[data-testid="investment-item"]')).toHaveCount.greaterThan(0)
    
    // 10. 문서 센터 확인
    await page.click('button:has-text("문서")')
    await expect(page.locator('[data-testid="document-center"]')).toBeVisible()
    
    // 11. 프로필 관리
    await page.click('button:has-text("프로필")')
    await expect(page.locator('input[name="name"]')).toBeVisible()
    
    // 12. 로그아웃
    await page.click('text=로그아웃')
    await expect(page).toHaveURL('/')
  })

  test('Admin workflow integration', async () => {
    // 관리자 로그인
    await page.goto('/auth/login')
    await page.fill('input[name="email"]', 'admin@example.com')
    await page.fill('input[name="password"]', 'AdminPassword123!')
    await page.click('button[type="submit"]')
    
    // 관리자 대시보드
    await page.goto('/admin')
    await expect(page.locator('h1')).toContainText('관리자 대시보드')
    
    // 회원 관리
    await page.click('text=회원 관리')
    await expect(page).toHaveURL('/admin/members')
    await expect(page.locator('[data-testid="member-list"]')).toBeVisible()
    
    // 투자 관리
    await page.click('text=투자 관리')
    await expect(page).toHaveURL('/admin/investments')
    await expect(page.locator('[data-testid="investment-list"]')).toBeVisible()
    
    // 배당금 관리
    await page.click('text=배당금 관리')
    await expect(page).toHaveURL('/admin/dividends')
    await expect(page.locator('[data-testid="dividend-management"]')).toBeVisible()
  })

  test('Error handling and recovery', async () => {
    // 잘못된 URL 접근
    await page.goto('/nonexistent-page')
    await expect(page.locator('text=404')).toBeVisible()
    
    // 인증 없이 보호된 페이지 접근
    await page.goto('/dashboard')
    await expect(page).toHaveURL('/auth/login')
    
    // 잘못된 로그인 시도
    await page.fill('input[name="email"]', 'wrong@example.com')
    await page.fill('input[name="password"]', 'wrongpassword')
    await page.click('button[type="submit"]')
    
    await expect(page.locator('text=이메일 또는 비밀번호가 올바르지 않습니다')).toBeVisible()
  })

  test('Cross-browser compatibility', async () => {
    // 기본 기능이 모든 브라우저에서 작동하는지 확인
    await page.goto('/')
    
    // CSS 그리드 지원 확인
    const supportsGrid = await page.evaluate(() => {
      return CSS.supports('display', 'grid')
    })
    expect(supportsGrid).toBe(true)
    
    // Fetch API 지원 확인
    const supportsFetch = await page.evaluate(() => {
      return typeof fetch !== 'undefined'
    })
    expect(supportsFetch).toBe(true)
    
    // Local Storage 지원 확인
    const supportsLocalStorage = await page.evaluate(() => {
      return typeof localStorage !== 'undefined'
    })
    expect(supportsLocalStorage).toBe(true)
  })

  test('Performance benchmarks', async () => {
    // 페이지 로드 성능 측정
    const startTime = Date.now()
    await page.goto('/')
    const loadTime = Date.now() - startTime
    
    expect(loadTime).toBeLessThan(3000) // 3초 이내 로드
    
    // API 응답 시간 측정
    const apiStartTime = Date.now()
    const response = await page.request.get('/api/projects')
    const apiTime = Date.now() - apiStartTime
    
    expect(response.status()).toBe(200)
    expect(apiTime).toBeLessThan(1000) // 1초 이내 응답
  })

  test('Mobile responsiveness', async () => {
    // 모바일 뷰포트 설정
    await page.setViewportSize({ width: 375, height: 667 })
    
    await page.goto('/')
    
    // 모바일 네비게이션 확인
    const mobileMenu = page.locator('[data-testid="mobile-menu"]')
    if (await mobileMenu.isVisible()) {
      await mobileMenu.click()
      await expect(page.locator('[data-testid="mobile-nav-items"]')).toBeVisible()
    }
    
    // 터치 이벤트 시뮬레이션
    await page.touchscreen.tap(100, 100)
    
    // 스크롤 테스트
    await page.evaluate(() => window.scrollTo(0, 500))
    await page.waitForTimeout(1000)
  })

  test('Accessibility compliance', async () => {
    await page.goto('/')
    
    // 키보드 네비게이션 테스트
    await page.keyboard.press('Tab')
    const focusedElement = await page.evaluate(() => document.activeElement?.tagName)
    expect(['A', 'BUTTON', 'INPUT']).toContain(focusedElement)
    
    // ARIA 레이블 확인
    const ariaLabels = await page.locator('[aria-label]').count()
    expect(ariaLabels).toBeGreaterThan(0)
    
    // 이미지 alt 텍스트 확인
    const images = await page.locator('img').all()
    for (const img of images) {
      const alt = await img.getAttribute('alt')
      expect(alt).toBeTruthy()
    }
  })

  test('Security features', async () => {
    // HTTPS 리다이렉트 확인 (프로덕션 환경)
    if (process.env.NODE_ENV === 'production') {
      const response = await page.request.get('http://example.com')
      expect(response.status()).toBe(301)
    }
    
    // CSP 헤더 확인
    await page.goto('/')
    const cspHeader = await page.evaluate(() => {
      const meta = document.querySelector('meta[http-equiv="Content-Security-Policy"]')
      return meta?.getAttribute('content')
    })
    
    if (cspHeader) {
      expect(cspHeader).toContain("default-src 'self'")
    }
    
    // XSS 방지 테스트
    await page.goto('/auth/login')
    await page.fill('input[name="email"]', '<script>alert("xss")</script>')
    
    // 스크립트가 실행되지 않아야 함
    const alertFired = await page.evaluate(() => {
      return new Promise(resolve => {
        const originalAlert = window.alert
        window.alert = () => {
          resolve(true)
          window.alert = originalAlert
        }
        setTimeout(() => resolve(false), 1000)
      })
    })
    
    expect(alertFired).toBe(false)
  })
})