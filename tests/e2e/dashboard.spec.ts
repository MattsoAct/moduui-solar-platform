import { test, expect } from '@playwright/test'

test.describe('Dashboard', () => {
  // Login before each test
  test.beforeEach(async ({ page }) => {
    await page.goto('/auth/login')
    await page.fill('input[name=\"email\"]', 'test@example.com')
    await page.fill('input[name=\"password\"]', 'Password123!')
    await page.click('button[type=\"submit\"]')
    await expect(page).toHaveURL('/dashboard')
  })

  test('should display dashboard overview', async ({ page }) => {
    // Check main dashboard elements
    await expect(page.locator('h1')).toContainText('대시보드')
    await expect(page.locator('[data-testid=\"total-investment\"]')).toBeVisible()
    await expect(page.locator('[data-testid=\"total-return\"]')).toBeVisible()
    await expect(page.locator('[data-testid=\"active-projects\"]')).toBeVisible()
  })

  test('should navigate between dashboard tabs', async ({ page }) => {
    // Test overview tab (default)
    await expect(page.locator('[data-testid=\"overview-content\"]')).toBeVisible()
    
    // Click investments tab
    await page.click('button:has-text(\"투자 내역\")')
    await expect(page.locator('[data-testid=\"investments-content\"]')).toBeVisible()
    
    // Click dividends tab
    await page.click('button:has-text(\"배당금\")')
    await expect(page.locator('[data-testid=\"dividends-content\"]')).toBeVisible()
    
    // Click documents tab
    await page.click('button:has-text(\"문서\")')
    await expect(page.locator('[data-testid=\"documents-content\"]')).toBeVisible()
    
    // Click referral tab
    await page.click('button:has-text(\"추천인\")')
    await expect(page.locator('[data-testid=\"referral-content\"]')).toBeVisible()
    
    // Click profile tab
    await page.click('button:has-text(\"프로필\")')
    await expect(page.locator('[data-testid=\"profile-content\"]')).toBeVisible()
  })

  test('should display investment statistics correctly', async ({ page }) => {
    // Check if statistics are displayed with proper formatting
    const totalInvestment = page.locator('[data-testid=\"total-investment\"] .amount')
    await expect(totalInvestment).toContainText('원')
    
    const totalReturn = page.locator('[data-testid=\"total-return\"] .amount')
    await expect(totalReturn).toContainText('원')
    
    // Check percentage formatting
    const returnRate = page.locator('[data-testid=\"return-rate\"]')
    await expect(returnRate).toContainText('%')
  })

  test('should show investment history', async ({ page }) => {
    await page.click('button:has-text(\"투자 내역\")')
    
    // Check if investment items are displayed
    const investmentItems = page.locator('[data-testid=\"investment-item\"]')
    await expect(investmentItems.first()).toBeVisible()
    
    // Check investment details
    await expect(investmentItems.first().locator('.project-name')).toBeVisible()
    await expect(investmentItems.first().locator('.investment-amount')).toBeVisible()
    await expect(investmentItems.first().locator('.status')).toBeVisible()
  })

  test('should display dividend history', async ({ page }) => {
    await page.click('button:has-text(\"배당금\")')
    
    // Check dividend summary
    await expect(page.locator('[data-testid=\"total-dividends\"]')).toBeVisible()
    await expect(page.locator('[data-testid=\"this-year-dividends\"]')).toBeVisible()
    
    // Check dividend history table
    const dividendItems = page.locator('[data-testid=\"dividend-item\"]')
    if (await dividendItems.count() > 0) {
      await expect(dividendItems.first().locator('.project-name')).toBeVisible()
      await expect(dividendItems.first().locator('.dividend-amount')).toBeVisible()
      await expect(dividendItems.first().locator('.payment-date')).toBeVisible()
    }
  })

  test('should manage documents', async ({ page }) => {
    await page.click('button:has-text(\"문서\")')
    
    // Check document categories
    await expect(page.locator('text=조합원 증명서')).toBeVisible()
    await expect(page.locator('text=투자 증명서')).toBeVisible()
    
    // Test document download
    const downloadPromise = page.waitForEvent('download')
    await page.click('button:has-text(\"다운로드\")')
    const download = await downloadPromise
    
    // Verify download
    expect(download.suggestedFilename()).toContain('.pdf')
  })

  test('should display referral information', async ({ page }) => {
    await page.click('button:has-text(\"추천인\")')
    
    // Check referral code
    await expect(page.locator('[data-testid=\"my-referral-code\"]')).toBeVisible()
    
    // Check referral statistics
    await expect(page.locator('[data-testid=\"total-referred\"]')).toBeVisible()
    await expect(page.locator('[data-testid=\"this-month-referred\"]')).toBeVisible()
    
    // Test referral code copy
    await page.click('button:has-text(\"복사\")')
    // Note: Clipboard API testing requires special setup in Playwright
  })

  test('should manage profile settings', async ({ page }) => {
    await page.click('button:has-text(\"프로필\")')
    
    // Check profile information
    await expect(page.locator('input[name=\"name\"]')).toBeVisible()
    await expect(page.locator('input[name=\"email\"]')).toBeVisible()
    await expect(page.locator('input[name=\"phoneNumber\"]')).toBeVisible()
    
    // Test profile update
    await page.fill('input[name=\"name\"]', '업데이트된 이름')
    await page.click('button:has-text(\"저장\")')
    
    // Should show success message
    await expect(page.locator('text=프로필이 업데이트되었습니다')).toBeVisible()
  })

  test('should handle notification preferences', async ({ page }) => {
    await page.click('button:has-text(\"프로필\")')
    
    // Scroll to notification settings
    await page.locator('[data-testid=\"notification-settings\"]').scrollIntoViewIfNeeded()
    
    // Toggle email notifications
    await page.click('input[name=\"emailNotifications\"]')
    
    // Toggle SMS notifications
    await page.click('input[name=\"smsNotifications\"]')
    
    // Save settings
    await page.click('button:has-text(\"알림 설정 저장\")')
    
    // Should show success message
    await expect(page.locator('text=알림 설정이 저장되었습니다')).toBeVisible()
  })

  test('should be responsive on different screen sizes', async ({ page }) => {
    // Test tablet view
    await page.setViewportSize({ width: 768, height: 1024 })
    await page.reload()
    
    await expect(page.locator('[data-testid=\"dashboard-content\"]')).toBeVisible()
    
    // Test mobile view
    await page.setViewportSize({ width: 375, height: 667 })
    await page.reload()
    
    // Check if mobile navigation works
    await expect(page.locator('[data-testid=\"mobile-tabs\"]')).toBeVisible()
  })

  test('should handle loading states', async ({ page }) => {
    // Intercept API calls to simulate slow loading
    await page.route('/api/dashboard/**', async route => {
      await new Promise(resolve => setTimeout(resolve, 1000))
      await route.continue()
    })
    
    await page.reload()
    
    // Should show loading spinner
    await expect(page.locator('[data-testid=\"loading-spinner\"]')).toBeVisible()
    
    // Wait for content to load
    await expect(page.locator('[data-testid=\"dashboard-content\"]')).toBeVisible()
  })

  test('should handle error states gracefully', async ({ page }) => {
    // Intercept API calls to simulate errors
    await page.route('/api/dashboard/investments', async route => {
      await route.fulfill({
        status: 500,
        contentType: 'application/json',
        body: JSON.stringify({ error: 'Internal Server Error' })
      })
    })
    
    await page.click('button:has-text(\"투자 내역\")')
    
    // Should show error message
    await expect(page.locator('text=데이터를 불러오는 중 오류가 발생했습니다')).toBeVisible()
    
    // Should show retry button
    await expect(page.locator('button:has-text(\"다시 시도\")')).toBeVisible()
  })

  test('should support keyboard navigation', async ({ page }) => {
    // Navigate tabs with keyboard
    await page.keyboard.press('Tab')
    await page.keyboard.press('ArrowRight')
    await page.keyboard.press('Enter')
    
    // Should switch to next tab
    await expect(page.locator('[data-testid=\"investments-content\"]')).toBeVisible()
  })
})