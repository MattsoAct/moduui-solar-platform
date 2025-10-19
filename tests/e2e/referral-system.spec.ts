import { test, expect, Page } from '@playwright/test'

test.describe('Referral System E2E Tests', () => {
  let page: Page

  test.beforeEach(async ({ page: testPage }) => {
    page = testPage
    await page.goto('/')
  })

  test.describe('Referral Registration Flow', () => {
    test('should register with referral code from URL', async () => {
      // Navigate to registration page with referral code
      await page.goto('/auth/register?ref=TEST123')

      // Check if referral code is pre-filled
      const referralInput = page.locator('input[name="referralCode"]')
      await expect(referralInput).toHaveValue('TEST123')

      // Fill out registration form
      await page.fill('input[name="email"]', 'newuser@example.com')
      await page.fill('input[name="password"]', 'StrongPassword123!')
      await page.fill('input[name="confirmPassword"]', 'StrongPassword123!')
      await page.fill('input[name="phoneNumber"]', '010-9876-5432')

      // Check terms and privacy agreements
      await page.check('input[name="agreeToTerms"]')
      await page.check('input[name="agreeToPrivacy"]')

      // Submit registration
      await page.click('button[type="submit"]')

      // Should redirect to verification page or success page
      await expect(page).toHaveURL(/\/(verification|dashboard)/)
    })

    test('should validate referral code before registration', async () => {
      await page.goto('/auth/register')

      // Click on "자세히 보기" to show referral info component
      await page.click('button:has-text("자세히 보기")')

      // Enter invalid referral code
      await page.fill('input[placeholder="추천인 코드를 입력하세요"]', 'INVALID123')
      await page.click('button:has-text("확인")')

      // Should show error message
      await expect(page.locator('text=유효하지 않은 추천인 코드입니다')).toBeVisible()
    })

    test('should show referrer information for valid code', async () => {
      await page.goto('/auth/register')

      // Mock API response for valid referral code
      await page.route('/api/referral/info', async (route) => {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            success: true,
            referrer: {
              name: '김추천',
              memberNumber: 'M240001',
              joinDate: '2024-01-15T00:00:00.000Z',
              referredCount: 5,
            },
            benefits: {
              newMember: [
                '회원가입 축하 포인트 1,000P 지급',
                '첫 투자 시 수수료 50% 할인',
                '투자 가이드북 무료 제공',
              ],
              referrer: [
                '추천 성공 시 2,000P 지급',
                '피추천인 투자 시 추가 1,000P 지급',
              ],
            },
          }),
        })
      })

      // Click on "자세히 보기" to show referral info component
      await page.click('button:has-text("자세히 보기")')

      // Enter valid referral code
      await page.fill('input[placeholder="추천인 코드를 입력하세요"]', 'VALID123')
      await page.click('button:has-text("확인")')

      // Should show referrer information
      await expect(page.locator('text=김추천')).toBeVisible()
      await expect(page.locator('text=M240001')).toBeVisible()
      await expect(page.locator('text=5명')).toBeVisible()

      // Should show benefits
      await expect(page.locator('text=회원가입 축하 포인트 1,000P')).toBeVisible()
      await expect(page.locator('text=추천 성공 시 2,000P')).toBeVisible()
    })
  })

  test.describe('Referral Dashboard', () => {
    test.beforeEach(async () => {
      // Mock login
      await page.route('/api/auth/login', async (route) => {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            success: true,
            token: 'mock-jwt-token',
            user: {
              id: 'user-123',
              email: 'test@example.com',
              member: {
                id: 'member-123',
                name: '홍길동',
                memberNumber: 'M240002',
              },
            },
          }),
        })
      })

      // Login
      await page.goto('/auth/login')
      await page.fill('input[name="email"]', 'test@example.com')
      await page.fill('input[name="password"]', 'password123')
      await page.click('button[type="submit"]')
      await page.waitForURL('/dashboard')
    })

    test('should display referral statistics', async () => {
      // Mock referral data API
      await page.route('/api/referral/my-referrals', async (route) => {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            myReferralCode: 'HONG123',
            referrer: null,
            stats: {
              totalReferred: 3,
              activeReferred: 2,
              totalInvestmentAmount: 5000000,
              estimatedRewards: 8000,
            },
            referredMembers: [
              {
                memberNumber: 'M240003',
                name: '김*동',
                joinDate: '2024-02-01T00:00:00.000Z',
                status: 'ACTIVE',
                totalInvestment: 2000000,
                investmentCount: 2,
              },
              {
                memberNumber: 'M240004',
                name: '이*희',
                joinDate: '2024-02-15T00:00:00.000Z',
                status: 'ACTIVE',
                totalInvestment: 3000000,
                investmentCount: 1,
              },
            ],
            rewards: {
              available: 8000,
              pending: 0,
              total: 8000,
            },
            shareInfo: {
              referralUrl: 'http://localhost:3000/auth/register?ref=HONG123',
              message: '모두의 태양광에 함께 참여하세요! 추천인 코드: HONG123',
            },
          }),
        })
      })

      // Navigate to referral tab
      await page.click('button:has-text("추천 현황")')

      // Check statistics display
      await expect(page.locator('text=3').first()).toBeVisible() // Total referred
      await expect(page.locator('text=2').first()).toBeVisible() // Active referred
      await expect(page.locator('text=5,000,000원')).toBeVisible() // Total investment
      await expect(page.locator('text=8,000P')).toBeVisible() // Rewards

      // Check referral code display
      await expect(page.locator('text=HONG123')).toBeVisible()

      // Check referred members list
      await expect(page.locator('text=김*동')).toBeVisible()
      await expect(page.locator('text=이*희')).toBeVisible()
      await expect(page.locator('text=M240003')).toBeVisible()
      await expect(page.locator('text=M240004')).toBeVisible()
    })

    test('should copy referral code to clipboard', async () => {
      // Mock referral data API
      await page.route('/api/referral/my-referrals', async (route) => {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            myReferralCode: 'HONG123',
            referrer: null,
            stats: { totalReferred: 0, activeReferred: 0, totalInvestmentAmount: 0, estimatedRewards: 0 },
            referredMembers: [],
            rewards: { available: 0, pending: 0, total: 0 },
            shareInfo: {
              referralUrl: 'http://localhost:3000/auth/register?ref=HONG123',
              message: '모두의 태양광에 함께 참여하세요! 추천인 코드: HONG123',
            },
          }),
        })
      })

      // Navigate to referral tab
      await page.click('button:has-text("추천 현황")')

      // Grant clipboard permissions
      await page.context().grantPermissions(['clipboard-read', 'clipboard-write'])

      // Click copy code button
      await page.click('button:has-text("코드 복사")')

      // Check if button text changes to "복사됨!"
      await expect(page.locator('button:has-text("복사됨!")')).toBeVisible()

      // Verify clipboard content
      const clipboardContent = await page.evaluate(() => navigator.clipboard.readText())
      expect(clipboardContent).toBe('HONG123')
    })

    test('should copy referral link to clipboard', async () => {
      // Mock referral data API
      await page.route('/api/referral/my-referrals', async (route) => {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            myReferralCode: 'HONG123',
            referrer: null,
            stats: { totalReferred: 0, activeReferred: 0, totalInvestmentAmount: 0, estimatedRewards: 0 },
            referredMembers: [],
            rewards: { available: 0, pending: 0, total: 0 },
            shareInfo: {
              referralUrl: 'http://localhost:3000/auth/register?ref=HONG123',
              message: '모두의 태양광에 함께 참여하세요! 추천인 코드: HONG123',
            },
          }),
        })
      })

      // Navigate to referral tab
      await page.click('button:has-text("추천 현황")')

      // Grant clipboard permissions
      await page.context().grantPermissions(['clipboard-read', 'clipboard-write'])

      // Click copy link button
      await page.click('button:has-text("링크 복사")')

      // Verify clipboard content
      const clipboardContent = await page.evaluate(() => navigator.clipboard.readText())
      expect(clipboardContent).toBe('http://localhost:3000/auth/register?ref=HONG123')
    })

    test('should open KakaoTalk share when clicking share button', async () => {
      // Mock referral data API
      await page.route('/api/referral/my-referrals', async (route) => {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            myReferralCode: 'HONG123',
            referrer: null,
            stats: { totalReferred: 0, activeReferred: 0, totalInvestmentAmount: 0, estimatedRewards: 0 },
            referredMembers: [],
            rewards: { available: 0, pending: 0, total: 0 },
            shareInfo: {
              referralUrl: 'http://localhost:3000/auth/register?ref=HONG123',
              message: '모두의 태양광에 함께 참여하세요! 추천인 코드: HONG123',
            },
          }),
        })
      })

      // Navigate to referral tab
      await page.click('button:has-text("추천 현황")')

      // Listen for popup
      const popupPromise = page.waitForEvent('popup')

      // Click KakaoTalk share button
      await page.click('button:has-text("카카오톡 공유")')

      // Verify popup opens with correct URL
      const popup = await popupPromise
      expect(popup.url()).toContain('story.kakao.com/share')
      expect(popup.url()).toContain(encodeURIComponent('http://localhost:3000/auth/register?ref=HONG123'))
    })
  })

  test.describe('Referral Benefits Display', () => {
    test('should show referral benefits on registration page', async () => {
      await page.goto('/auth/register')

      // Should show referral benefits section
      await expect(page.locator('text=추천인 혜택')).toBeVisible()
      await expect(page.locator('text=회원가입 축하 포인트 1,000P')).toBeVisible()
      await expect(page.locator('text=첫 투자 시 수수료 50% 할인')).toBeVisible()
      await expect(page.locator('text=투자 가이드북 무료 제공')).toBeVisible()
    })

    test('should show referral benefits in dashboard', async () => {
      // Mock login and navigate to dashboard
      await page.route('/api/auth/login', async (route) => {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            success: true,
            token: 'mock-jwt-token',
            user: { id: 'user-123', email: 'test@example.com' },
          }),
        })
      })

      await page.goto('/auth/login')
      await page.fill('input[name="email"]', 'test@example.com')
      await page.fill('input[name="password"]', 'password123')
      await page.click('button[type="submit"]')
      await page.waitForURL('/dashboard')

      // Mock referral data
      await page.route('/api/referral/my-referrals', async (route) => {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            myReferralCode: 'TEST123',
            referrer: null,
            stats: { totalReferred: 0, activeReferred: 0, totalInvestmentAmount: 0, estimatedRewards: 0 },
            referredMembers: [],
            rewards: { available: 0, pending: 0, total: 0 },
            shareInfo: {
              referralUrl: 'http://localhost:3000/auth/register?ref=TEST123',
              message: '모두의 태양광에 함께 참여하세요! 추천인 코드: TEST123',
            },
          }),
        })
      })

      // Navigate to referral tab
      await page.click('button:has-text("추천 현황")')

      // Check benefits sections
      await expect(page.locator('text=신규 회원 혜택')).toBeVisible()
      await expect(page.locator('text=추천인 혜택')).toBeVisible()
      await expect(page.locator('text=추천 성공 시 2,000P')).toBeVisible()
      await expect(page.locator('text=피추천인 투자 시 추가 1,000P')).toBeVisible()
    })
  })

  test.describe('Error Handling', () => {
    test('should handle API errors gracefully', async () => {
      // Mock login
      await page.route('/api/auth/login', async (route) => {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            success: true,
            token: 'mock-jwt-token',
            user: { id: 'user-123', email: 'test@example.com' },
          }),
        })
      })

      // Mock API error
      await page.route('/api/referral/my-referrals', async (route) => {
        await route.fulfill({
          status: 500,
          contentType: 'application/json',
          body: JSON.stringify({
            error: '서버 오류가 발생했습니다',
          }),
        })
      })

      await page.goto('/auth/login')
      await page.fill('input[name="email"]', 'test@example.com')
      await page.fill('input[name="password"]', 'password123')
      await page.click('button[type="submit"]')
      await page.waitForURL('/dashboard')

      // Navigate to referral tab
      await page.click('button:has-text("추천 현황")')

      // Should show error message
      await expect(page.locator('text=추천 현황을 불러오는데 실패했습니다')).toBeVisible()

      // Should show retry button
      await expect(page.locator('button:has-text("다시 시도")')).toBeVisible()
    })

    test('should handle network errors', async () => {
      await page.goto('/auth/register')

      // Click on "자세히 보기" to show referral info component
      await page.click('button:has-text("자세히 보기")')

      // Mock network error
      await page.route('/api/referral/info', async (route) => {
        await route.abort('failed')
      })

      // Enter referral code
      await page.fill('input[placeholder="추천인 코드를 입력하세요"]', 'TEST123')
      await page.click('button:has-text("확인")')

      // Should show network error message
      await expect(page.locator('text=추천인 정보 확인 중 오류가 발생했습니다')).toBeVisible()
    })
  })

  test.describe('Mobile Responsiveness', () => {
    test('should work properly on mobile devices', async () => {
      // Set mobile viewport
      await page.setViewportSize({ width: 375, height: 667 })

      await page.goto('/auth/register')

      // Check if referral section is visible and functional on mobile
      await expect(page.locator('text=추천인 코드')).toBeVisible()

      // Click on "자세히 보기" button
      await page.click('button:has-text("자세히 보기")')

      // Should show referral info component
      await expect(page.locator('input[placeholder="추천인 코드를 입력하세요"]')).toBeVisible()

      // Test mobile-specific interactions
      await page.fill('input[placeholder="추천인 코드를 입력하세요"]', 'MOBILE123')
      await page.tap('button:has-text("확인")')
    })
  })
})